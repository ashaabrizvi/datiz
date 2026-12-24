-- Past puzzles can be played for 7 days. A late answer is saved, so it is scored once and
-- shown as played, but it never changes a streak, earns no XP and does not count on the
-- leaderboard. Safe to re-run. Works with the app version before and after it.

-- 1. Mark late answers --------------------------------------------------------
ALTER TABLE public.user_attempts ADD COLUMN IF NOT EXISTS is_late BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. record_attempt: same as 004, plus the late rule --------------------------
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
  v_kind       TEXT;
  v_published  DATE;
  v_late       BOOLEAN;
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
  SELECT options, difficulty, explanation, kind, published_at INTO v_options, v_difficulty, v_expl, v_kind, v_published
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

  -- Late: a daily puzzle answered on any day but its own, on the learner's calendar.
  v_late := v_kind = 'puzzle' AND v_published IS DISTINCT FROM v_today;

  IF v_is_correct AND NOT v_late THEN
    v_xp := 10;
    IF p_time_ms < 30000 THEN v_xp := v_xp + 5; END IF;
    IF v_difficulty = 'hard' THEN v_xp := ROUND(v_xp * 1.5); END IF;
  END IF;

  INSERT INTO public.user_attempts (user_id, challenge_id, selected_option, is_correct, time_taken_ms, xp_earned, is_late)
  VALUES (p_user, p_challenge, p_selected, v_is_correct, p_time_ms, v_xp, v_late)
  ON CONFLICT (user_id, challenge_id) DO NOTHING;

  IF NOT FOUND THEN
    -- Already attempted: report the result again, award nothing.
    RETURN jsonb_build_object(
      'is_correct', v_is_correct, 'xp_earned', 0, 'correct_option', v_correct_ix,
      'explanation', v_expl, 'already_attempted', true);
  END IF;

  IF v_late THEN
    SELECT current_streak INTO v_new_streak FROM public.streaks WHERE user_id = p_user;
    RETURN jsonb_build_object(
      'is_correct', v_is_correct, 'xp_earned', 0, 'correct_option', v_correct_ix,
      'explanation', v_expl, 'current_streak', COALESCE(v_new_streak, 0), 'already_attempted', false, 'late', true);
  END IF;

  -- Streak counts today's puzzle, right or wrong.
  SELECT * INTO v_streak FROM public.streaks WHERE user_id = p_user FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.streaks (user_id, current_streak, longest_streak, last_active_date)
    VALUES (p_user, 1, 1, v_today);
    v_new_streak := 1;
  ELSIF v_streak.last_active_date >= v_today THEN
    -- Later than today happens after flying west. The streak is kept, not restarted.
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
    'explanation', v_expl, 'current_streak', v_new_streak, 'already_attempted', false, 'late', false);
END;
$$;

REVOKE ALL ON FUNCTION public.record_attempt(UUID, UUID, INTEGER, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;

-- 3. Leaderboard: same as 016, without late answers ---------------------------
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
  SELECT p.id, p.username, NULL::TEXT, p.level,
         COALESCE(SUM(a.xp_earned), 0) AS weekly_xp,
         COUNT(a.id) FILTER (WHERE a.is_correct) AS correct_count,
         COALESCE(s.current_streak, 0) AS current_streak
  FROM public.profiles p
  JOIN public.user_attempts a
    ON a.user_id = p.id AND a.attempted_at >= DATE_TRUNC('week', NOW()) AND NOT a.is_late
  LEFT JOIN public.streaks s ON s.user_id = p.id
  GROUP BY p.id, p.username, p.level, s.current_streak
  ORDER BY weekly_xp DESC, correct_count DESC
  LIMIT LEAST(GREATEST(p_limit, 1), 100);
$$;
REVOKE ALL ON FUNCTION public.leaderboard_week(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.leaderboard_week(INTEGER) TO authenticated;
