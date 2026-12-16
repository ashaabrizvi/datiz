-- Phase 0 hardening. Safe to re-run.
-- 1. Waitlist: consent timestamp, inserts only from the server.
-- 2. Events table for first party analytics, server writes only.
-- 3. Challenges readable by signed in users, without the answer key.
-- 4. Attempts, streaks, XP written only through record_attempt(), so users cannot edit them.
-- 5. Live weekly leaderboard function replaces the never refreshed materialized view.

-- 1. Waitlist ---------------------------------------------------------------
ALTER TABLE public.waitlist ADD COLUMN IF NOT EXISTS consented_at TIMESTAMPTZ;
DROP POLICY IF EXISTS "Waitlist insert for all" ON public.waitlist;
-- RLS stays on with no policies: only the server secret key can read or write.

-- 2. Events -----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (char_length(name) <= 60),
  props      JSONB NOT NULL DEFAULT '{}'::jsonb,
  path       TEXT,
  referrer   TEXT,
  session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_events_name_time ON public.events (name, created_at);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- 3. Challenges without the answer key -------------------------------------
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS choices JSONB;

CREATE OR REPLACE FUNCTION public.challenges_set_choices()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.choices := (
    SELECT COALESCE(jsonb_agg(o - 'is_correct' ORDER BY ord), '[]'::jsonb)
    FROM jsonb_array_elements(NEW.options) WITH ORDINALITY AS t(o, ord)
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS challenges_choices ON public.challenges;
CREATE TRIGGER challenges_choices
  BEFORE INSERT OR UPDATE OF options ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.challenges_set_choices();

UPDATE public.challenges SET options = options; -- backfill choices

REVOKE ALL ON public.challenges FROM anon, authenticated;
GRANT SELECT (id, track, difficulty, title, question, code_snippet, choices, tags, published_at, created_at)
  ON public.challenges TO authenticated;

DROP POLICY IF EXISTS "Challenges are public" ON public.challenges;
DROP POLICY IF EXISTS "Challenges readable when signed in" ON public.challenges;
CREATE POLICY "Challenges readable when signed in" ON public.challenges
  FOR SELECT TO authenticated USING (true);

-- 4. Attempts, streaks, profiles -------------------------------------------
DROP POLICY IF EXISTS "Users see own attempts" ON public.user_attempts;
DROP POLICY IF EXISTS "Users insert own attempts" ON public.user_attempts;
CREATE POLICY "Users see own attempts" ON public.user_attempts
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
REVOKE INSERT, UPDATE, DELETE ON public.user_attempts FROM anon, authenticated;

DROP POLICY IF EXISTS "Users see own streak" ON public.streaks;
DROP POLICY IF EXISTS "Users upsert own streak" ON public.streaks;
CREATE POLICY "Users see own streak" ON public.streaks
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
REVOKE INSERT, UPDATE, DELETE ON public.streaks FROM anon, authenticated;

-- Users may edit their name and avatar, not their XP or level.
REVOKE UPDATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (username, display_name, avatar_url, track_focus, updated_at) ON public.profiles TO authenticated;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);

-- record_attempt: the only write path for attempts, streaks and XP.
-- Grades with the stored answer key, so correctness is deterministic.
-- p_tz is the learner's IANA timezone, used to decide which day it is for the streak.
DROP FUNCTION IF EXISTS public.increment_xp(UUID, INTEGER);
CREATE OR REPLACE FUNCTION public.record_attempt(
  p_user UUID,
  p_challenge UUID,
  p_selected INTEGER,
  p_time_ms INTEGER,
  p_tz TEXT DEFAULT 'UTC'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_options    JSONB;
  v_difficulty TEXT;
  v_expl       TEXT;
  v_correct_ix INTEGER;
  v_is_correct BOOLEAN;
  v_xp         INTEGER := 0;
  v_tz         TEXT := 'UTC';
  v_today      DATE;
  v_streak     public.streaks%ROWTYPE;
  v_new_streak INTEGER;
  v_total      INTEGER;
  v_levels     INTEGER[] := ARRAY[0,100,250,500,1000,2000,4000,7500,12000,20000];
  v_level      INTEGER;
BEGIN
  SELECT options, difficulty, explanation INTO v_options, v_difficulty, v_expl
  FROM public.challenges WHERE id = p_challenge;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'not_found');
  END IF;

  SELECT (ord - 1)::INTEGER INTO v_correct_ix
  FROM jsonb_array_elements(v_options) WITH ORDINALITY AS t(o, ord)
  WHERE (o->>'is_correct')::BOOLEAN
  LIMIT 1;

  v_is_correct := COALESCE(p_selected = v_correct_ix, false);

  IF EXISTS (SELECT 1 FROM pg_catalog.pg_timezone_names WHERE name = p_tz) THEN
    v_tz := p_tz;
  END IF;
  v_today := (NOW() AT TIME ZONE v_tz)::DATE;

  IF v_is_correct THEN
    v_xp := 10;
    IF p_time_ms < 30000 THEN v_xp := v_xp + 5; END IF;
    IF v_difficulty = 'hard' THEN v_xp := ROUND(v_xp * 1.5); END IF;
  END IF;

  INSERT INTO public.user_attempts (user_id, challenge_id, selected_option, is_correct, time_taken_ms, xp_earned)
  VALUES (p_user, p_challenge, p_selected, v_is_correct, p_time_ms, v_xp)
  ON CONFLICT (user_id, challenge_id) DO NOTHING;

  IF NOT FOUND THEN
    -- Already attempted: report the result again, award nothing.
    RETURN jsonb_build_object(
      'is_correct', v_is_correct, 'xp_earned', 0, 'correct_option', v_correct_ix,
      'explanation', v_expl, 'already_attempted', true);
  END IF;

  -- Streak counts any completed challenge, right or wrong.
  SELECT * INTO v_streak FROM public.streaks WHERE user_id = p_user FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.streaks (user_id, current_streak, longest_streak, last_active_date)
    VALUES (p_user, 1, 1, v_today);
    v_new_streak := 1;
  ELSIF v_streak.last_active_date = v_today THEN
    v_new_streak := v_streak.current_streak;
  ELSE
    v_new_streak := CASE WHEN v_streak.last_active_date = v_today - 1 THEN v_streak.current_streak + 1 ELSE 1 END;
    UPDATE public.streaks
       SET current_streak = v_new_streak,
           longest_streak = GREATEST(longest_streak, v_new_streak),
           last_active_date = v_today,
           updated_at = NOW()
     WHERE user_id = p_user;
  END IF;

  IF v_xp > 0 THEN
    UPDATE public.profiles SET xp_total = xp_total + v_xp, updated_at = NOW()
     WHERE id = p_user RETURNING xp_total INTO v_total;
    SELECT COUNT(*) INTO v_level FROM unnest(v_levels) AS l WHERE v_total >= l;
    UPDATE public.profiles SET level = GREATEST(v_level, 1) WHERE id = p_user;
  END IF;

  RETURN jsonb_build_object(
    'is_correct', v_is_correct, 'xp_earned', v_xp, 'correct_option', v_correct_ix,
    'explanation', v_expl, 'current_streak', v_new_streak, 'already_attempted', false);
END;
$$;

REVOKE ALL ON FUNCTION public.record_attempt(UUID, UUID, INTEGER, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;

-- 5. Leaderboard -------------------------------------------------------------
DROP MATERIALIZED VIEW IF EXISTS public.leaderboard_weekly;

CREATE OR REPLACE FUNCTION public.leaderboard_week(p_limit INTEGER DEFAULT 50)
RETURNS TABLE (
  id UUID, username TEXT, display_name TEXT, level INTEGER,
  weekly_xp BIGINT, correct_count BIGINT, current_streak INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.id, p.username, p.display_name, p.level,
         COALESCE(SUM(a.xp_earned), 0) AS weekly_xp,
         COUNT(a.id) FILTER (WHERE a.is_correct) AS correct_count,
         COALESCE(s.current_streak, 0) AS current_streak
  FROM public.profiles p
  JOIN public.user_attempts a
    ON a.user_id = p.id AND a.attempted_at >= DATE_TRUNC('week', NOW())
  LEFT JOIN public.streaks s ON s.user_id = p.id
  GROUP BY p.id, p.username, p.display_name, p.level, s.current_streak
  ORDER BY weekly_xp DESC, correct_count DESC
  LIMIT LEAST(GREATEST(p_limit, 1), 100);
$$;

REVOKE ALL ON FUNCTION public.leaderboard_week(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.leaderboard_week(INTEGER) TO authenticated;
