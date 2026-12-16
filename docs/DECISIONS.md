# Decisions

Newest first. One entry per decision: date, decision, why.

## 2026-12-16: CLAUDE.md keeps the AGENTS.md import

CLAUDE.md already contained `@AGENTS.md` (the Next.js 16 warning). The hard rules were added below it, so both load in every session.

## 2026-12-16: Phase 0 commits run build only until lint and tests exist

The repo has no lint or test setup. Until Phase 0 step 3 adds them, each commit runs `next build` (which includes type checking). Adding ESLint and a test runner is proposed in `docs/AUDIT.md`.
