# What next
Updated 2026-12-20

## Now (at most 3, in order)
1. Buy the Datiz domain and set up its email. Why: contact page, waitlist emails and share links all wait on it. Done when: datizdaily.com serves the site and mail to the contact address arrives.
2. Turn on email: add the Resend key as a Cloudflare Worker secret, then set CONTACT_EMAIL_LIVE to true. Done when: joining the waitlist sends the confirmation email with the icon.
3. Write and review puzzles for February 2027. Why: the 30 approved puzzles run out on 30 January. Done when: 28 more puzzles pass the verifier and the review.

## Waiting on the owner
- Buy the domain (costs money). Follow docs/DOMAIN.md.
- Decide if the Google sign in button stays: confirm the Google provider is set up in Supabase.

## Next
- Add the Datiz icon to the login and signup pages (they still show the word only).
- Check share previews on LinkedIn and X once the domain is live.
- Upload the puzzle review skill to Claude chat if reviews will happen there.

## Later (not this phase)
- Python, Excel and Business Case tracks.
- Paid plan and the first 100 early access offer.
- AI for Data track (phase 3).

## Dates to watch
- 2027-01-01: daily puzzles start. LAUNCH_DATE in lib/site.ts.
- 2027-01-30: last scheduled puzzle.

## Done recently
- 2026-12-20: warm dark theme, light by default (PR #19)
- 2026-12-20: Datiz icon and logo (PR #18)
- 2026-12-20: shorter contact, terms and privacy (PR #17)
- 2026-12-20: pre-launch Today page, account menu, claims fixes (PR #16)
