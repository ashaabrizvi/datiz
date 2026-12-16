# Datiz

Daily reps for people who work with data. Write the query. Then catch what the AI got wrong.

Live at https://datizdaily.com (moving there, see `docs/DOMAIN.md`).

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
- `docs/DOMAIN.md`: domain, DNS and email setup
- `supabase/migrations/`: database schema, apply in order
