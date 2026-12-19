# Daily puzzle audit

Goal: one "Spot the bug" puzzle a day, the same for everyone, playable with no sign up.
This is the audit before any code change. Branch: `feat/daily-puzzle`.

## What exists today

| Piece | Where | Notes |
| --- | --- | --- |
| Questions | `public.challenges` (002, 004) | track, difficulty, title, question, code_snippet, options (answer key), choices (options without `is_correct`, set by trigger), explanation, tags, published_at |
| Attempts | `public.user_attempts` | `UNIQUE (user_id, challenge_id)`: one scored attempt per challenge per learner |
| Grading, XP, streak | `public.record_attempt()` (004) | Security definer, callable only by the server. Grades with the stored key, picks "today" with the learner's time zone (`p_tz`, falls back to UTC), streak counts any completed attempt |
| Read access | 004 | `anon` has no grant on challenges. `authenticated` reads a column list that leaves out `options` and `explanation` |
| Submit route | `app/api/challenge/submit` | Signed in only, calls `record_attempt` with the admin client |
| Landing sample | `components/marketing/FirstChallenge.tsx`, `lib/firstChallenge.ts` | Static AI Review sample graded in the browser |
| Analytics | `lib/analytics/{events,client}.ts`, `/api/events` | Allow list of names, flat props, no IP, session id in sessionStorage |
| Option UI | `components/challenge/OptionButton.tsx` | idle, selected, checking, correct, wrong, dim. Icon plus word on every state |
| OG image | `lib/og/render.tsx`, `app/opengraph-image.tsx` | `next/og` ImageResponse, verified on Workers |

## Decision: reuse `challenges` and `user_attempts`

Puzzles become rows in `challenges` with `kind = 'puzzle'`. Reasons:

- `record_attempt` and `user_attempts` key on `challenges.id`. Reusing the table means signed in
  learners get XP and streak through the same tamper proof function, with no new write path.
- `UNIQUE (user_id, challenge_id)` already gives one scored attempt per puzzle per learner.
- The `choices` trigger already strips the answer key.

New columns on `challenges` (migration 007): `kind`, `puzzle_number`, `status`, `bug_type`,
`schema_tables`, `fixed_query`, `why_ai`. `published_at` is the puzzle's publish_date.
No new tables.

What changes in access (007):

- `anon` and `authenticated` may read approved puzzles with `published_at` up to one day ahead of
  the UTC date, and only the safe columns. `options`, `explanation`, `fixed_query`, `why_ai`
  and `bug_type` stay server only (bug_type names the bug, so it is a spoiler).
- Signed in learners keep reading practice challenges as before. Draft and future puzzles are
  invisible to every client role.

## What is new

- Puzzle data lives in the repo (`puzzles/sql/*.ts`) with sample tables, the expected result and a
  runnable variant per option. A generated seed migration (008) loads them as `draft`.
- `npm run puzzles:verify`: runs every puzzle in Node's built in SQLite and proves the AI query is
  wrong, the fix is right and exactly one option is right. Part of `npm test`.
- `/today` (public), `/api/puzzle/today` (public, no answers), `/api/puzzle/answer` (grades on the server).
- `/puzzle/[n]/opengraph-image` per puzzle share card.
- Anonymous results in localStorage, signed in results through `record_attempt`.
- Landing hero and a preview of today's puzzle in place of the static sample.
- Five analytics events.

## Files I will change

- `supabase/migrations/007_daily_puzzle.sql` (new, not applied), `008_puzzle_seed.sql` (generated, not applied)
- `lib/puzzles/*` (types, date logic, grading, share text, local store, data source)
- `puzzles/sql/*` (30 puzzles), `scripts/puzzles/*` (verifier, seed generator)
- `app/today/*`, `app/api/puzzle/*`, `app/puzzle/[n]/*`, `app/preview/today/*` (dev only)
- `components/puzzle/*`, `components/marketing/TodayPreview.tsx`
- `app/page.tsx`, `app/layout.tsx`, `lib/site.ts`, `lib/og/render.tsx` (hero and OG text)
- `app/(app)/challenge/page.tsx` (practice list must skip puzzles)
- `lib/analytics/events.ts`, `components/marketing/SiteChrome.tsx`, `app/privacy/page.tsx` (time zone cookie)
- Removed: `components/marketing/FirstChallenge.tsx`, `lib/firstChallenge.ts` and its test (replaced by the preview)
- Tests in `tests/`, screenshots in `docs/ui-shots/`, `docs/DECISIONS.md`

## Not touched

Hosting and Cloudflare config, auth, `/api/explain`, `AI_MODEL`, Phase 1 in browser SQL.
