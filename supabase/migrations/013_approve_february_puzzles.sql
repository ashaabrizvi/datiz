-- Approves the 28 February 2027 puzzles (31 to 58) after one review pass with all edits applied.
-- Owner approval: 2026-12-21. Needs 012_puzzle_seed_february.sql first.
UPDATE public.challenges SET status = 'approved'
WHERE kind = 'puzzle' AND status = 'draft' AND puzzle_number BETWEEN 31 AND 58;
