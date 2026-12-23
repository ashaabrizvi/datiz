-- Real names stay private. Before this, anyone with the public API key could read
-- every profile, including the full name Google sends at sign up.

-- 1. People can read only their own profile. The leaderboard function below runs with
--    its own rights, so it still works.
DROP POLICY IF EXISTS "Profiles are public" ON public.profiles;
DROP POLICY IF EXISTS "Users see own profile" ON public.profiles;
CREATE POLICY "Users see own profile" ON public.profiles
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = id);
REVOKE ALL ON public.profiles FROM anon;
GRANT SELECT ON public.profiles TO authenticated;

-- 2. The leaderboard shows the public name (username) only. display_name stays in the
--    result, always empty, so the function keeps its shape for code already deployed.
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
    ON a.user_id = p.id AND a.attempted_at >= DATE_TRUNC('week', NOW())
  LEFT JOIN public.streaks s ON s.user_id = p.id
  GROUP BY p.id, p.username, p.level, s.current_streak
  ORDER BY weekly_xp DESC, correct_count DESC
  LIMIT LEAST(GREATEST(p_limit, 1), 100);
$$;
REVOKE ALL ON FUNCTION public.leaderboard_week(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.leaderboard_week(INTEGER) TO authenticated;

-- 3. Rules for public names, enforced here because people can now change them.
--    Same rule as lib/username.ts. Sam and sam count as the same name.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_username_format;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_username_format
  CHECK (username ~ '^[A-Za-z0-9._-]{3,20}$');
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_lower_idx ON public.profiles (LOWER(username));

-- 4. New accounts: use the username they typed, or a neutral one. Never part of the email.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_base TEXT := LEFT(REGEXP_REPLACE(COALESCE(NEW.raw_user_meta_data->>'username', ''), '[^A-Za-z0-9._-]', '', 'g'), 20);
  v_name TEXT;
  v_try  INTEGER := 0;
BEGIN
  IF LENGTH(v_base) < 3 THEN
    v_base := 'learner-' || SUBSTR(MD5(NEW.id::TEXT), 1, 6);
  END IF;
  v_name := v_base;
  LOOP
    BEGIN
      INSERT INTO public.profiles (id, username, display_name, avatar_url)
      VALUES (NEW.id, v_name, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url')
      ON CONFLICT (id) DO NOTHING;
      RETURN NEW;
    EXCEPTION WHEN unique_violation THEN
      v_try := v_try + 1;
      IF v_try > 5 THEN RAISE; END IF;
      v_name := LEFT(v_base, 15) || '-' || SUBSTR(MD5(NEW.id::TEXT || v_try::TEXT), 1, 4);
    END;
  END LOOP;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
