# Datiz

Daily reps for people who work with data. Write the query. Then catch what the AI got wrong.

Hosted on Netlify (https://datiz.netlify.app), moving to https://datizdaily.com. See `docs/DOMAIN.md`.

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
- `docs/DOMAIN.md`: Netlify, Cloudflare DNS and email setup
- `supabase/migrations/`: database schema, apply in order
