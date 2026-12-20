@AGENTS.md

# Datiz: rules for every session

Datiz is a daily practice app for people who work with data.
Positioning line: "Daily reps for people who work with data. Write the query. Then catch what the AI got wrong."
Website: datizdaily.com (dailydatiz.com redirects to it).
Founder: Ashaab, solo, about one hour a day. Work in phases and stop at the end of each phase for review.

## Hard rules

1. Write the product name as **Datiz** in all copy, metadata and code identifiers. Never "DATIZ" or "datiz" in user-facing text.
2. Use **synthetic data only**. Never use any employer or client data, names, schemas or screenshots.
3. Do not mention Bain, McKinsey, Google or any company as a claim of rigor or affiliation.
4. **No em dashes** anywhere in copy or comments. Plain, direct language.
5. **Correctness is decided by a deterministic result check.** The AI model never decides if an answer is right.
6. The Anthropic API key and all AI calls stay on the server. Nothing secret in the client. Only `NEXT_PUBLIC_*` values may reach the browser.
7. Do not add features outside the current phase.
8. Small, reviewable commits. Run the build, lint and tests before each commit.
9. If something is ambiguous and blocking, ask. Otherwise decide, and write the decision in `docs/DECISIONS.md`.

## Product scope

- Launch tracks: SQL, Python (pandas), Excel, Business Case. Every track has an AI Review mode: the learner reviews AI-written work that contains a subtle flaw, finds it, fixes it and explains why.
- Phase 3 only: AI for Data track. No in-browser training of deep learning models.
- Free tier forever: one daily challenge, streak, basic path.

## Quality bars

- First challenge interactive within 2 seconds on a mid-range Android phone on 4G.
- Result feedback under 200 ms after pressing Run for small datasets.
- Accessible: keyboard navigation, readable contrast, no color-only signals.
- Every challenge tested against at least three different correct queries before it ships.

## Project notes

- Next.js 16 (App Router). Read `node_modules/next/dist/docs/` before using an API you are unsure of. `middleware.ts` is deprecated in favor of `proxy.ts`.
- Supabase for auth and data. Schema lives in `supabase/migrations/`.
- Audit and current state: `docs/AUDIT.md`. Decisions log: `docs/DECISIONS.md`.

## Agents (in `.claude/agents/`)

- `ship-check`: run all checks before a commit or merge.
- `ui-shots`: screenshots in both themes at 390px and 1280px.
- `content-reviewer`: review user-facing words for truth and clarity.
- `puzzle-writer` then `puzzle-reviewer`: draft and review daily puzzles.
- `pr-reporter`: PR description and the owner's short report.
- `next-steps`: keep `docs/NEXT.md` current.
