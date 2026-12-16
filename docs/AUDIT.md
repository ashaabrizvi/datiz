# Datiz repo audit

Date: 2026-12-16. Branch audited: `claude/sharp-hypatia-lxzx4m` (same as `main` after PR #6).

## Summary

The Next.js app builds cleanly and has a working shape: landing page, email and Google sign-in, a multiple choice quiz, streaks, a leaderboard and an AI explain button. But it is not ready to collect real users. The Supabase project is paused, the waitlist on the old static page saves nothing, XP never increments, users can edit their own XP, and answers are sent to the browser before the user picks one. None of the Phase 1 core (in-browser SQL, result-set grader, content files) exists yet. Treat the current app as a prototype to refactor, not a base to polish.

## What exists

| Area | Files | State |
|---|---|---|
| Old static landing | `index.html` (+ identical `index.html.bak`) | Probably what ashaabrizvi.com/datiz serves. Waitlist form only shows a success message; **emails are not stored anywhere**. |
| Next.js landing | `app/page.tsx`, `components/landing/*` | Builds. Has company-name claims, "Duolingo" tagline, pre-answered sample, fake streak block, newsletter form. |
| Auth | `app/(auth)/login`, `signup`, `callback`, `middleware.ts` | Email/password and Google OAuth via Supabase. Worked in June. No email code (OTP) login yet. |
| Quiz | `app/(app)/challenge`, `components/challenge/QuizFlow.tsx`, `app/api/challenge/submit` | Multiple choice only. Correctness checked on the server against `options[i].is_correct`. |
| Progress | `app/(app)/dashboard`, `profile`, `leaderboard`, `lib/streak.ts`, `lib/constants.ts` | Streak, XP, levels, weekly leaderboard. |
| AI explain | `app/api/explain`, `lib/ai/explain.ts` | Server side, Claude Haiku, streamed. Key stays on the server. |
| Waitlist API | `app/waitlist/route.ts` | Inserts into Supabase `waitlist`. No confirmation email, no spam guard. |
| Schema | `supabase/migrations/001..003` + `002_seed.sql` | 4 tables, a leaderboard materialized view, 26 seeded multiple choice questions. |

## What runs

- `next build`: passes (Next.js 16.2.9, Turbopack, TypeScript clean). One warning: `middleware.ts` is deprecated, rename to `proxy.ts`.
- Lint: **no ESLint config or script.**
- Tests: **none.**
- Supabase project `datiz` (ref `xntrkhszdtncdxieivia`): **status INACTIVE (paused)**. While paused, sign-in, the quiz and the waitlist API on the Vercel app all fail. Restoring it is your call (Supabase dashboard, Restore project). Free projects pause after about a week of no traffic.
- Live URLs (ashaabrizvi.com/datiz, datiz4data.vercel.app, datizdaily.com, dailydatiz.com) were not reachable from this session's network, so what is live is unverified.

## What is broken (by severity)

### Critical
1. **Old landing loses every email.** `index.html` `handleWaitlist()` never sends the email anywhere.
2. **Supabase paused.** See above.
3. **XP never increments.** `submit/route.ts` calls `rpc('increment_xp')`, but no migration defines that function. `profiles.xp_total` stays 0, so levels never move.
4. **Users can cheat freely.** RLS policy "Users can update own profile" lets a user set their own `xp_total` and `level` from the browser. "Users upsert own streak" is `FOR ALL`, so users can write any streak value.
5. **Answers leak to the client.** The challenge page passes full `options` (with `is_correct`) and `explanation` to the browser, and the `challenges` table is publicly readable. Anyone can read the answer before choosing.

### High
6. **Repeat submits are counted again.** The attempt upsert uses `ignoreDuplicates`, so a second submit for the same challenge silently skips the insert but still updates the streak and calls the XP function.
7. **Dates are UTC.** Streak and "today's challenge" use `toISOString()`. For a learner in India the day rolls over at 5:30 am.
8. **Leaderboard never refreshes.** The materialized view refresh cron is commented out, so it shows data from when it was created.
9. **Newsletter form always says "subscribed"**, even on a server error (no `res.ok` check).
10. **AI explain has no rate limit or cache.** Any signed-in user can call it in a loop and spend API credit.
11. **Daily challenge does not match the brief.** Seeded `published_at` dates were relative to the day the seed ran, so they have all passed. The page falls back to "first unattempted", which is not "one challenge chosen by date".

### Medium (copy and rules)
12. Company claims: "Bain, McKinsey, Google-level rigor" in `app/page.tsx` and `index.html`.
13. Tagline "The Duolingo for Data Professionals" in the page and in `app/layout.tsx` metadata.
14. Claims an "Analytics and AI" offering that does not exist.
15. Em dashes in `app/page.tsx`, `app/layout.tsx`, `signup`, `dashboard`, `ChallengePreview.tsx`, `index.html`, `002_seed.sql`.
16. Product name written as "DATIZ" throughout.
17. Seed question "Market Sizing" uses a real chain as a reference ("Starbucks revenue" option). Replace in Phase 1 content.
18. No privacy policy, terms or contact page. No consent line on email forms.
19. No analytics.

## Environment variables

| Name | Where | Used by | Status |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | all Supabase calls | required |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | all Supabase calls | required, safe to expose |
| `ANTHROPIC_API_KEY` | server only | `lib/ai/explain.ts` | required for AI explain |
| `RESEND_API_KEY` | server only | nothing yet | needed for waitlist confirmation (Phase 0) |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | nothing yet | likely needed for XP/streak writes once user write access is removed |
| `NEXT_PUBLIC_SITE_URL` | client + server | nothing yet | needed for canonical URLs and OAuth redirects on datizdaily.com |

There is no `.env.example`. One should be added.

## Dead code and clutter

- `index.html.bak`, `README.md.bak`: identical copies, delete.
- `index.html`: keep only until the domain move is done, then delete (it is the old GitHub Pages page).
- `components/landing/WaitlistForm.tsx`: unused.
- `components/landing/StreakDemo.tsx`: only used by the empty streak block the brief removes.
- `app/api/challenge/today`, `app/api/streak`, `app/api/leaderboard`: no caller in the UI.
- `public/*.svg` (`file`, `globe`, `next`, `vercel`, `window`): create-next-app defaults, unused.
- Unused dependencies: `framer-motion`, `recharts`, `react-hot-toast`, `ai`, `resend` (until Phase 0 email). Remove what Phase 0 and 1 do not need; smaller bundle helps the 2 second bar.
- `README.md`: still the create-next-app template.

## Gap to Phase 1 (for planning, not for now)

Not started: in-browser SQL engine, result-set grader, YAML/JSON content files with a validation script, datasets with schema viewer, challenge types beyond multiple choice, guest play before sign-up, hint ladder, streak freeze, timezone-aware daily pick, email code login, explain cache and rate limit, reusable streak module, event analytics. The current `challenges` table and `QuizFlow` will be replaced rather than extended.

## Proposed folder structure

```
datiz/
  CLAUDE.md                  rules for every session
  docs/                      AUDIT.md, DECISIONS.md, DOMAIN.md, content guide
  content/
    challenges/              one YAML file per challenge (sql-001.yaml ...)
    datasets/                synthetic datasets (retail, ecommerce, subscriptions, cards) + schema files
  scripts/
    validate-content.ts      fails the build on a bad challenge file
  app/
    (marketing)/             landing, privacy, terms, contact
    (auth)/                  login, callback
    (app)/                   today, practice, profile, leaderboard
    api/                     waitlist, explain, attempts, events
  components/
    ui/                      Button, Card, Input, Badge
    challenge/               runners per type: choice, fill-blank, build-query, spot-bug, ai-review
    marketing/               landing sections
  lib/
    engine/                  in-browser SQL engine wrapper and result-set grader (pure, tested)
    content/                 loader and schema (zod) for challenge files
    analytics/               track() wrapper, server and client
    supabase/                client and server helpers
    ai/                      server-only Claude calls
  packages/
    habit-core/              streak, freeze, XP, daily pick, hint ladder. No Datiz copy. Reusable in WitStreak.
  supabase/migrations/       numbered, idempotent
  tests/                     unit tests for engine, grader, habit-core, content validation
  proxy.ts                   replaces middleware.ts
```

`packages/habit-core` can start as a plain folder with its own `index.ts` and tests; a real workspace package can wait until WitStreak needs it.

## Proposed order for the rest of Phase 0

1. Restore the Supabase project (you), add ESLint, a test runner (Vitest) and `.env.example`.
2. Landing copy fixes (company claims, tagline, tracks plus AI Review, em dashes, Datiz casing, early offer).
3. Interactive first challenge on the landing page, remove the fake streak block.
4. Privacy, terms, contact pages and the consent line.
5. Waitlist: confirmation email via Resend, honeypot plus rate limit, correct error handling.
6. Analytics events (proposal: Vercel Web Analytics custom events or Plausible; I will record the pick in DECISIONS.md).
7. Domain setup on Vercel and a `docs/DOMAIN.md` with your DNS and redirect steps.
8. Fix the critical data bugs (3 to 6) as a small separate commit, since real users will arrive from the landing page.

## Phase 0 status (updated 2026-12-16)

| Audit item | Status |
|---|---|
| 1. Old landing loses emails | Open until the redirect in `docs/DOMAIN.md` step 7. The new landing stores emails. |
| 2. Supabase paused | Fixed. Restored; free projects pause again after about a week with no traffic. |
| 3 to 6. XP, cheating, answer leak, repeat submits | Fixed in migration 004 (`record_attempt`), tested in a rolled back transaction. |
| 7. UTC dates | Fixed for streaks (learner timezone). Daily pick by timezone is Phase 1. |
| 8. Leaderboard refresh | Fixed: live `leaderboard_week()` function. |
| 9. Newsletter false success | Fixed: replaced by the early access form, which checks the response. |
| 10. AI explain limits | Partial: 20 per user per day per server instance. Stored allowance and cache are Phase 1. |
| 11. Daily challenge by date | Phase 1. |
| 12 to 16. Copy rules | Fixed in app code. `index.html` is left as is until it becomes the redirect. |
| 17. Real company in seed question | Fixed in the seed file and the database. |
| 18. Legal pages, consent | Fixed: `/privacy`, `/terms`, `/contact`, consent checkbox on the form. |
| 19. Analytics | Fixed: `landing_view`, `first_challenge_started`, `first_challenge_solved`, `waitlist_joined`. |
| Extra: "no questions" | Root cause was RLS on `challenges` with no read policy. Fixed in 004. |
| Extra: buttons had no background | Tailwind v4 needs `bg-(--var)`, not `bg-[--var]`. Fixed across components. |
| Extra: sign up trigger callable via API | Fixed in migration 005. |
| Lint and tests | Added: ESLint 9, Vitest, `npm run check`. |
