-- Moves puzzles 31 to 58 one day earlier, so 31 January 2027 has a puzzle and nobody
-- loses a streak that day. Puzzle 31 is on 31 January, puzzle 58 on 27 February.
-- Safe to re-run. Two steps because each date can hold only one puzzle.
UPDATE public.challenges SET published_at = DATE '2127-01-31' + (puzzle_number - 31)
WHERE kind = 'puzzle' AND puzzle_number BETWEEN 31 AND 58;
UPDATE public.challenges SET published_at = DATE '2027-01-31' + (puzzle_number - 31)
WHERE kind = 'puzzle' AND puzzle_number BETWEEN 31 AND 58;
