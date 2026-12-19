# Decisions

Newest first. One entry per decision: date, decision, why.

## 2026-12-16: No theme-color meta tags; theme script at the start of body

Netlify adds an HTML comment to every page's `<head>`. Together with the light and dark `theme-color` meta tags, it made React log hydration error #418 on every page. React then rebuilds the page on the client, which costs load time.

I reproduced it locally with the same injected comment. Removing the `theme-color` tags fixed it. They only tinted the phone browser bar, so dropping them costs little.

The no-flash script also moved from `<head>` to the first line of `<body>`, so nothing of ours sits next to the injected comment. It still runs before any content paints; this was tested with a stored Dark choice on a light device.

## 2026-12-16: Theme system (Sunrise and Dusk)

- **Tokens.** They live in `app/globals.css`, named as in the brief (`--bg`, `--card`, ...). Tailwind v4 has no `tailwind.config`, so `@theme inline` maps them to utilities.
- **Old names.** Legacy names such as `--color-gold` and `--color-bg-card` were renamed to the new tokens across all screens, so every page repaints. Only the challenge screen was rebuilt in the new style; the other screens keep their old layouts on the new colors.
- **No flash.** The CSS follows the device by default. A one-line inline script sets `data-theme` only for an explicit Light or Dark choice. Auto therefore works without JavaScript, and there is nothing to swap after load.
- **Signed-in theme.** On signed-in pages the profile value wins when it differs from the device (new device case). There is a one-time switch on the first page of a new device; accepted.
- **New tokens.** I added `--on-streak` (check mark on done days), track colors, `--scrim` and `--card-shadow` to both themes.
- **Challenge screen in Phase 0.**
  - The query editor panel is read only: the learner reviews the code and picks an answer. Running queries in the browser is Phase 1.
  - The main button says "Check answer" rather than "Run", since nothing runs yet.
  - The answer is still checked on the server by `record_attempt`.
- **Before-answer hint.** It comes from the challenge's own tags (generic ones like "basics" are filtered out). It is deterministic, with no AI.
- **After-answer nudge.** After a wrong answer, "Need a nudge?" asks the existing server-side explain route for a second explanation. The AI never decides correctness.
- **Countdown removed.** The visible 90 second countdown is gone: a red timer did not fit "calm". Time taken is still measured and still feeds the speed bonus.
- **Contrast fixes.** Three Sunrise pairs fell short of the contrast rule. After review, the founder approved the fixes:
  - Sunrise `--accent` changes from `#D6452B` to `#D4442B`, so labels on it reach 4.51:1.
  - Done-day dots get a `--streak-pill-text` outline, which reaches 6.96:1 against the page.

  Details are in `docs/DESIGN.md`.
- **Design preview.** `/preview/challenge` shows the screen with synthetic data for design review. It returns 404 in production.

## 2026-12-16: Host on Netlify, DNS and email routing on Cloudflare

Founder's call: two Vercel projects building the same repo were confusing. Netlify project `datiz` replaces Vercel; Cloudflare holds DNS and forwards hello@datizdaily.com. Cloudflare DNS records for Netlify are **DNS only** (grey cloud) so Netlify can issue certificates. Extra domains are Netlify aliases and the app redirects them to datizdaily.com (`next.config.ts`), which keeps redirects in code and works the same on any host. Analytics stay first party (Netlify's own analytics are paid). The Netlify variable uses the Supabase **publishable** key (`sb_publishable_...`), not the legacy anon JWT; same role, independently rotatable.

## 2026-12-16: ESLint 9, not 10

`eslint-config-next` 16.2.9 bundles an `eslint-plugin-react` that crashes on ESLint 10 (`getFilename is not a function`). Pinned ESLint 9 until the Next config supports 10. Vitest is the test runner. `npm run check` runs lint, tests and build.

## 2026-12-16: Analytics are first party, stored in Supabase

Events go to `/api/events` and into a Supabase `events` table. No cookies, no third party script, no IP stored. A random id in `sessionStorage` groups one visit. Why: free, privacy friendly, no consent banner needed, and Phase 1 events (day_n_return, streak_length) can be computed with SQL against our own tables. Vercel custom events need a paid plan; Plausible costs money. Revisit if volume grows past what the free Supabase tier handles comfortably.

## 2026-12-16: Waitlist and events write with the server secret key

The anon insert policy on `waitlist` was removed. Only the server, holding `SUPABASE_SECRET_KEY`, can write. Without this, a bot could skip the spam guard by calling the Supabase REST API directly with the public anon key.

## 2026-12-16: Spam guard is honeypot, timing and a soft rate limit

Hidden `company` field, reject submits under 1.5 s after the visitor first focuses the form, and 5 signups per IP per hour per server instance. Bots get a fake success so they do not adapt. The rate limit is in memory, so it is best effort on serverless. Good enough for a waitlist; revisit with a stored limiter if spam shows up.

## 2026-12-16: Waitlist position is counted, not a sequence

The confirmation email says your position and whether you are in the first 100. Position is the count of rows created up to yours, because failed inserts (duplicates) leave gaps in sequences.

## 2026-12-16: Landing CTA is early access, not sign up

The primary actions are "Try today's challenge" (no sign up) and "Join early access". "Sign in" stays in the header for existing accounts. The current signed in app is a prototype that Phase 1 replaces, so we should not push new visitors into it.

## 2026-12-16: Landing first challenge is an AI Review multiple choice item

It shows the positioning ("catch what the AI got wrong") in under 60 seconds. The answer key is in the client bundle; acceptable for a free demo item, and grading is still a fixed check, not a model. Real challenges are graded on the server or by the in-browser result-set grader in Phase 1.

## 2026-12-16: Contact address is hello@datizdaily.com

Used on contact, privacy and terms pages and as the email sender. Needs forwarding set up (see docs/DOMAIN.md). Change `CONTACT_EMAIL` in `lib/site.ts` if you prefer another address.

## 2026-12-16: Legal pages name no person

Privacy and terms describe Datiz as an independent project governed by Indian law, with the contact email. If you register a business or want your name as the data fiduciary, update both pages. These pages are plain language drafts, not legal advice.

## 2026-12-16: Prototype data bugs fixed now, in the database

Grading, XP, streaks and level are written only by the `record_attempt` database function, called by the server. Users can no longer write their own XP, streak or attempts, and cannot read the answer key (`options`); they read `choices` instead. Streak days use the learner's timezone. The streak counts any completed challenge, right or wrong. The leaderboard is a live function instead of a materialized view that was never refreshed. Why now: real users will arrive from the landing page before Phase 1 ships.

## 2026-12-16: Root cause of "no questions"

RLS was enabled on `challenges` with no read policy, so every read returned zero rows even though 26 questions were seeded. Fixed in migration 004.

## 2026-12-16: CLAUDE.md keeps the AGENTS.md import

CLAUDE.md already contained `@AGENTS.md` (the Next.js 16 warning). The hard rules were added below it, so both load in every session.

## 2026-12-19: Host on Cloudflare Workers with OpenNext

Cloudflare Workers is the only host. The app is built with the OpenNext adapter (`@opennextjs/cloudflare`) and deployed by Workers Builds, the same flow WitStreak uses. vinext was not chosen: it is beta and rebuilds Next.js on Vite, which risks behavior changes in a move that should change only the host. Supabase stays as the database and auth. Audit: `docs/CLOUDFLARE_AUDIT.md`.

## 2026-12-19: Next.js 16.2.9 to 16.5.3

Every adapter release that supports `proxy.ts` requires Next.js 16.3.3 or later, and the latest one requires 16.5.2 or later. We moved to 16.5.3, the latest 16.x. Build, lint, tests and the browser checks pass with no visual change.

## 2026-12-19: No R2 bucket

The incremental cache uses static assets instead of R2, so the free plan covers hosting and no billing setup is needed. Datiz does not use ISR, so nothing is lost.

## 2026-12-19: Workers Builds setup for datiz

The `datiz` Worker deploys through Workers Builds from GitHub (`ashaabrizvi/datiz`). Build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy`. It reuses the account's existing build token (named "witstreak build token"). For the first deploy the trigger watches the branch `claude/sharp-hypatia-lxzx4m`. After the merge it must watch `main`. Build variables hold only public values: the Supabase URL, the publishable key, `NEXT_PUBLIC_SITE_URL` and `NODE_VERSION`. Server secrets are added by the owner as Worker secrets.

## 2026-12-19: AI model is one setting, default Claude Haiku 5.5

The AI explain endpoint read a hard-coded `claude-haiku-4-5-20251001`, the previous Haiku generation. The current Haiku on the Anthropic models page is Claude Haiku 5.5 (`claude-haiku-5-5`), and it is cheaper ($0.10 / $0.50 per million tokens against $1 / $5). The model now comes from `AI_MODEL`, with `claude-haiku-5-5` as the default. To go back, set `AI_MODEL=claude-haiku-4-5-20251001` in the Worker settings. Haiku 5.5 thinks before answering by default and that counts toward the output cap, so `max_tokens` went from 400 to 2000. The prompt still asks for at most 3 short paragraphs, and only answer text reaches the learner. The key stays only in the `ANTHROPIC_API_KEY` Worker secret. Deploys run with `--keep-vars` so a dashboard value for `AI_MODEL` is not wiped by the next push.
