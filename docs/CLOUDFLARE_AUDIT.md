# Cloudflare Workers compatibility audit

Date: 2026-12-19. Target: Cloudflare Workers through the OpenNext adapter (`@opennextjs/cloudflare`), Worker name `datiz`, free plan, `workers.dev` address first.

## Adapter choice

- **OpenNext (`@opennextjs/cloudflare`) with Workers Builds.** It runs the real Next.js 16 build, so pages, fonts, metadata and `proxy.ts` behave as they do today.
- vinext (Cloudflare's newer option for new apps) rebuilds Next.js on Vite and is still beta. For an existing app that must not change behavior, it is the riskier path.
- WitStreak deploys with `wrangler.jsonc` plus Workers Builds (dashboard repo import). OpenNext uses the same config file, the same dashboard and the same Workers Builds flow.

## Server routes

| Route | What it does | Node-only features | Workers status |
| --- | --- | --- | --- |
| `app/(auth)/callback/route.ts` | Supabase `exchangeCodeForSession`, then redirect | None | Works |
| `app/api/challenge/submit/route.ts` | Calls `record_attempt` with the admin client | None (Supabase JS uses fetch) | Works, needs `SUPABASE_SECRET_KEY` at runtime |
| `app/api/events/route.ts` | Stores analytics events | None | Works |
| `app/api/explain/route.ts` | Streams an AI explanation (Anthropic SDK) | None (SDK is fetch based and supports Workers) | Works after the fix below |
| `app/api/waitlist/route.ts` | Saves the waitlist row, sends the email (Resend) | None (Resend uses fetch) | Works, needs secrets at runtime |
| `app/sitemap.ts`, `app/robots.ts` | Static metadata routes | None | Works, built at build time |

Dynamic pages rendered per request: `/challenge`, `/dashboard`, `/leaderboard`, `/profile`, `/settings`. Static pages: `/`, `/contact`, `/login`, `/signup`, `/preview/challenge`, `/privacy`, `/terms`.

## Middleware

`proxy.ts` (Next.js 16 replacement for `middleware.ts`) refreshes the Supabase session and redirects signed-out users away from app pages. It runs on the Node.js runtime. OpenNext supports Node middleware since 1.20.3, but marks it experimental. Our proxy only reads cookies, calls `auth.getUser()` and redirects, so the risk is low. It is tested in the local preview and in the live smoke test.

## Packages

| Package | Node-only? | Notes |
| --- | --- | --- |
| `@anthropic-ai/sdk` | No | Fetch based, supports Workers |
| `@supabase/ssr`, `@supabase/supabase-js` | No | Fetch based |
| `resend` | No | Fetch based |
| `zod`, `server-only` | No | Pure JS |
| `next/font/google` | No | Fonts are downloaded at build time and served as static files |

No code in `app`, `components`, `lib` or `proxy.ts` imports `fs`, `path`, `crypto`, `child_process`, `Buffer` or other Node-only modules. No route sets `export const runtime = 'edge'` (the edge runtime is not supported by OpenNext). `next/image` is not used, so no image binding is needed.

## Environment variables (names only)

Public, inlined into the browser bundle at **build** time (must be Workers Builds build variables):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`

Server only, read at **runtime** (must be Worker secrets):

- `SUPABASE_SECRET_KEY`
- `ANTHROPIC_API_KEY`
- `RESEND_API_KEY` (optional, no email is sent without it)
- `EMAIL_FROM` (optional, plain variable is fine)

Server only, optional plain variable (type Text in the dashboard):

- `AI_MODEL`: the Claude model for AI explanations. Unset means `claude-haiku-5-5`. Deploys use `--keep-vars` so a dashboard value survives each push.

Set automatically: `NODE_ENV`.

## What breaks on Workers and the fix

| Issue | Effect | Fix |
| --- | --- | --- |
| Anthropic client is created at module load with `process.env.ANTHROPIC_API_KEY` | On Workers, env is bound per request. A client made before that can end up without a key. | Create the client inside the function, on first use. |
| In-memory rate limiter (`lib/spam.ts`) | Each Worker isolate has its own memory, so limits are per isolate, not global. | Accept as best effort for now (same as serverless today). A shared limit would need KV or Durable Objects later. |
| `NEXT_PUBLIC_*` values missing at build | Browser bundle would have empty Supabase settings. | Add them as Build variables in Workers Builds and in local `.env` for preview. |
| Hard-coded `https://datizdaily.com` in `lib/email/confirmation.ts` and `next.config.ts` | Links point at the domain before it is attached. | Use `SITE_URL` from `NEXT_PUBLIC_SITE_URL` (Step 7). |
| Outbound fetch to private addresses | Not used. | Set `global_fetch_strictly_public` as OpenNext recommends. |
| Node APIs used by Next.js itself | Need Node compatibility. | `nodejs_compat` flag and a recent `compatibility_date`. |
| Incremental cache | OpenNext defaults suggest R2, which may need billing setup. | Use the static assets incremental cache. No ISR is used, so nothing is lost. |
| Free plan CPU limit (10 ms per request) | Server-rendered pages might go over on cold starts. | Most pages are static. Watch the dashboard after deploy. The paid plan raises this if needed. |
