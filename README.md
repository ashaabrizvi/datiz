# Datiz

Daily reps for people who work with data. Write the query. Then catch what the AI got wrong.

Hosted on Cloudflare Workers with the OpenNext adapter: https://datiz.ashaabrizvi11.workers.dev. Every push to the watched branch deploys through Workers Builds. See `docs/CLOUDFLARE_AUDIT.md`.

## Run locally

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev                  # http://localhost:3000
npm run check                # lint, tests, build
```

## Docs

- `CLAUDE.md`: rules for every working session
- `docs/AUDIT.md`: state of the repo
- `docs/DECISIONS.md`: decisions log
- `docs/CLOUDFLARE_AUDIT.md`: how hosting works on Cloudflare
- `docs/DOMAIN.md`: domain and email plan (being rewritten for Cloudflare)
- `supabase/migrations/`: database schema, apply in order
