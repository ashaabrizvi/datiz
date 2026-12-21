# What next
Updated 2026-12-21

## Now (at most 3, in order)
1. Decide how the bug type rule in the puzzle verifier should work. Why: 14 of 16 bug types are already used twice, so most February puzzles fail the check. Done when: the rule is written in docs/DECISIONS.md and scripts/puzzles/verify.ts matches it.
2. Write and review 28 puzzles for February 2027 with puzzle-writer then puzzle-reviewer. Why: the 30 approved puzzles run out on 30 January. Done when: 28 more puzzles pass the verifier and the review and are approved.
3. Buy the Datiz domain and set up its email. Why: the contact page, waitlist emails and share links all wait on it. Done when: datizdaily.com serves the site and mail to the contact address arrives.

## Waiting on the owner
- Decide the bug type rule for the puzzle set (blocks February puzzles).
- Buy the domain (costs money). Follow docs/DOMAIN.md.
- Add RESEND_API_KEY as a Cloudflare Worker secret once the domain email works, then set CONTACT_EMAIL_LIVE to true.
- Decide if the Google sign in button stays: confirm the Google provider is set up in Supabase.

## Next
- Turn on email after the domain: check that joining the waitlist sends the confirmation email with the icon.
- Add Resend back to the privacy page once email is sent (noted in docs/DECISIONS.md).
- Add the Datiz icon to the login and signup pages (they still show the word only).
- Check share previews on LinkedIn and X once the domain is live.
- Delete the old index.html once the domain redirect is done (docs/AUDIT.md).
- Remove unused dependencies to help the 2 second bar (docs/AUDIT.md lists them).

## Later (not this phase)
- Python, Excel and Business Case tracks.
- Paid plan and the first 100 early access offer.
- AI for Data track (phase 3).

## Dates to watch
- 2027-01-01: daily puzzles start. LAUNCH_DATE in lib/site.ts.
- 2027-01-30: last scheduled puzzle. February puzzles must be approved and loaded before this.

## Done recently
- 2026-12-21: ship-check, ui-shots, puzzle-writer and pr-reporter agents (PR #21)
- 2026-12-21: content-reviewer and next-steps agents (PR #20)
- 2026-12-20: warm dark theme, light by default (PR #19)
- 2026-12-20: Datiz icon and logo (PR #18)
- 2026-12-20: all 30 January puzzles approved and loaded in the live database
