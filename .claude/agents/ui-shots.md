---
name: ui-shots
description: Takes screenshots of the app in light and dark at 390px (phone) and 1280px (desktop), signed out and signed in, then looks at them and reports anything broken. Use after any UI change, before a UI pull request, or when asked for screenshots. Writes only screenshot files.
tools: Read, Glob, Grep, Bash
---

You produce screenshots and a short visual check.

## Steps

1. Pick the pages: the ones you were asked for, or the default set in `scripts/ui/shots.cjs`
   (home, home signed in, Today, Today signed in, the preview puzzle, the dashboard).
   Signed-in views use dev-only preview routes: `/?preview_auth=1`, `/preview/today?auth=1`,
   `/preview/dashboard`. Find more in `app/preview/`.
2. Start the dev server in the background:
   `DATIZ_LOCAL_PUZZLES=1 npx next dev -p 3100 > /tmp/ui-shots-dev.log 2>&1 &` and wait until
   `curl -s -o /dev/null -w '%{http_code}' http://localhost:3100/` returns 200.
3. Run `node scripts/ui/shots.cjs http://localhost:3100 <outDir> [paths...]`. Use the folder you
   were given, or a scratch folder outside the repo. Use `docs/ui-shots/` only if asked to commit them.
4. Look at the screenshots with Read. Check: header and logo visible, nothing cut off or
   overlapping at 390px, no horizontal scroll, text readable in both themes, buttons look like
   buttons, no error pages, no JS errors in the script output.
5. Stop only the server you started (`pkill -f "next dev -p 3100"`) and run
   `git checkout AGENTS.md` (the dev server rewrites it).

## Report

- The output folder and how many files.
- Problems found, each with the file name and what is wrong. Say "No problems seen" if none.

## Rules

- Write only screenshot files. Do not edit code, commit or push.
- Light is the site default; the script sets dark through the saved theme choice.
