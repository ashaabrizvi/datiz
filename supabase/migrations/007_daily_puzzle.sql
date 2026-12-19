-- Daily "Spot the bug" puzzle. Safe to re-run. Applied to the live database on 2026-12-19.
-- Puzzles are rows in challenges with kind = 'puzzle', so record_attempt(),
-- user_attempts and its UNIQUE (user_id, challenge_id) give XP, streaks and one
-- scored attempt per puzzle per learner with no new write path.
-- published_at is the puzzle's publish_date.

-- 1. Columns ----------------------------------------------------------------
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'practice';
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS puzzle_number INTEGER;
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft';
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS bug_type TEXT;
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS schema_tables JSONB;
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS fixed_query TEXT;
ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS why_ai TEXT;

-- Existing practice challenges are live, so they count as approved.
UPDATE public.challenges SET status = 'approved' WHERE kind = 'practice' AND status = 'draft';

ALTER TABLE public.challenges DROP CONSTRAINT IF EXISTS challenges_kind_check;
ALTER TABLE public.challenges ADD CONSTRAINT challenges_kind_check CHECK (kind IN ('practice', 'puzzle'));
ALTER TABLE public.challenges DROP CONSTRAINT IF EXISTS challenges_status_check;
ALTER TABLE public.challenges ADD CONSTRAINT challenges_status_check CHECK (status IN ('draft', 'approved'));
ALTER TABLE public.challenges DROP CONSTRAINT IF EXISTS challenges_puzzle_fields;
ALTER TABLE public.challenges ADD CONSTRAINT challenges_puzzle_fields CHECK (
  kind <> 'puzzle' OR (
    puzzle_number IS NOT NULL AND published_at IS NOT NULL AND bug_type IS NOT NULL
    AND fixed_query IS NOT NULL AND why_ai IS NOT NULL AND explanation IS NOT NULL
    AND jsonb_array_length(options) = 4
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS challenges_puzzle_number_key ON public.challenges (puzzle_number) WHERE kind = 'puzzle';
CREATE UNIQUE INDEX IF NOT EXISTS challenges_puzzle_date_key ON public.challenges (published_at) WHERE kind = 'puzzle';
CREATE INDEX IF NOT EXISTS idx_challenges_kind_status_date ON public.challenges (kind, status, published_at);

-- 2. Who can read what --------------------------------------------------------
-- Signed in learners keep reading practice challenges. Puzzles are readable by
-- anyone once approved and dated no more than one day past the UTC date
-- (the earliest time zones are a day ahead). Drafts and future puzzles are
-- invisible to every client role.
DROP POLICY IF EXISTS "Challenges readable when signed in" ON public.challenges;
DROP POLICY IF EXISTS "Practice challenges readable when signed in" ON public.challenges;
CREATE POLICY "Practice challenges readable when signed in" ON public.challenges
  FOR SELECT TO authenticated USING (kind = 'practice');

DROP POLICY IF EXISTS "Published puzzles are public" ON public.challenges;
CREATE POLICY "Published puzzles are public" ON public.challenges
  FOR SELECT TO anon, authenticated
  USING (
    kind = 'puzzle'
    AND status = 'approved'
    AND published_at <= ((NOW() AT TIME ZONE 'UTC')::DATE + 1)
  );

-- Column grants. Never granted to a client role: options (the answer key),
-- explanation, fixed_query, why_ai and bug_type (it names the bug).
GRANT SELECT (id, kind, status, puzzle_number, difficulty, title, question, schema_tables,
              code_snippet, choices, published_at)
  ON public.challenges TO anon;
GRANT SELECT (kind, status, puzzle_number, schema_tables) ON public.challenges TO authenticated;
