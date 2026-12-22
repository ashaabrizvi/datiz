-- Sign up failed when the username was already taken, and Google sign up failed when two
-- people had the same name before the @ in their email. Now a taken name gets a short
-- random ending instead. Safe to re-run.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_base TEXT := LEFT(COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'username'), ''), NULLIF(SPLIT_PART(NEW.email, '@', 1), ''), 'learner'), 20);
  v_name TEXT := v_base;
  v_try  INTEGER := 0;
BEGIN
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
