-- One email a day, for players who ask for it. A row exists only while the email is on.
-- Only the server can read or change this table. Safe to re-run.

CREATE TABLE IF NOT EXISTS public.daily_reminders (
  user_id      UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  timezone     TEXT NOT NULL,
  -- In the unsubscribe link. It can only stop this email, nothing else.
  token        UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  -- The player's own date of the last email, so nobody gets two in a day.
  last_sent_on DATE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.daily_reminders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.daily_reminders FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_reminders TO service_role;

-- Turns the email on. Turning it on again keeps the link and only updates the time zone.
CREATE OR REPLACE FUNCTION public.turn_on_daily_reminder(p_user UUID, p_tz TEXT)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  INSERT INTO public.daily_reminders (user_id, timezone)
  VALUES (p_user, COALESCE((SELECT name FROM pg_catalog.pg_timezone_names WHERE name = p_tz), 'UTC'))
  ON CONFLICT (user_id) DO UPDATE SET timezone = EXCLUDED.timezone
  RETURNING timezone;
$$;

-- Picks the emails that are due and marks them as sent in the same step, so two runs at once
-- can never send twice. Due means: it is 8:00 to 11:59 where the player is, today's puzzle
-- exists, they have not played it, and no email went out today. The extra hours are for
-- trying again when sending fails.
CREATE OR REPLACE FUNCTION public.claim_daily_reminders(p_limit INTEGER DEFAULT 100)
RETURNS TABLE (user_id UUID, email TEXT, token UUID, puzzle_number INTEGER, title TEXT, streak INTEGER)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH due AS (
    SELECT r.user_id, u.email::TEXT AS email, z.today, c.puzzle_number, c.title,
           CASE WHEN s.last_active_date >= z.today - 1 THEN s.current_streak ELSE 0 END AS streak
    FROM public.daily_reminders r
    JOIN (
      SELECT name, (NOW() AT TIME ZONE name)::DATE AS today, EXTRACT(HOUR FROM NOW() AT TIME ZONE name) AS hour
      FROM pg_catalog.pg_timezone_names
    ) z ON z.name = r.timezone
    JOIN auth.users u ON u.id = r.user_id AND u.email IS NOT NULL AND u.email_confirmed_at IS NOT NULL
    JOIN public.challenges c ON c.kind = 'puzzle' AND c.status = 'approved' AND c.published_at = z.today
    LEFT JOIN public.streaks s ON s.user_id = r.user_id
    WHERE z.hour BETWEEN 8 AND 11
      AND (r.last_sent_on IS NULL OR r.last_sent_on < z.today)
      AND NOT EXISTS (SELECT 1 FROM public.user_attempts a WHERE a.user_id = r.user_id AND a.challenge_id = c.id)
    ORDER BY r.user_id
    LIMIT LEAST(GREATEST(p_limit, 1), 100)
    FOR UPDATE OF r SKIP LOCKED
  )
  UPDATE public.daily_reminders r SET last_sent_on = due.today
  FROM due WHERE r.user_id = due.user_id
  RETURNING r.user_id, due.email, r.token, due.puzzle_number, due.title, COALESCE(due.streak, 0);
$$;

REVOKE ALL ON FUNCTION public.turn_on_daily_reminder(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_daily_reminders(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.turn_on_daily_reminder(UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_daily_reminders(INTEGER) TO service_role;
