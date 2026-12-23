-- Approves the 32 March 2027 puzzles (59 to 90) after one review pass with all edits applied.
-- Owner approval: 2026-12-23. Needs 017_puzzle_seed_march.sql first.
UPDATE public.challenges SET status = 'approved'
WHERE kind = 'puzzle' AND status = 'draft' AND puzzle_number BETWEEN 59 AND 90;
