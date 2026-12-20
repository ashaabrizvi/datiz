-- Approves the 8 puzzles that passed the first review unchanged in substance.
-- Applied to the live database on 2026-12-19. Each one is served from its own publish date.
UPDATE public.challenges SET status = 'approved'
WHERE kind = 'puzzle' AND status = 'draft' AND puzzle_number IN (2, 5, 6, 13, 19, 20, 21, 24);
