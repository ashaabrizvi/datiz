# What next
Updated 2026-12-23

## Now (at most 3, in order)
1. Approve the 32 March puzzles (docs/PUZZLE_REVIEW.md, puzzles 59 to 90) and load them. Why: the live puzzles run out on 27 February. Done when: migration 017 and an approval migration are applied to the live database.
2. Buy the Datiz domain and set up its email. Why: the contact page, waitlist emails and share links all wait on it. Done when: datizdaily.com serves the site and mail to the contact address arrives.

## Waiting on the owner
- Edit the launch posts in docs/LAUNCH_POSTS.md. Only you can fill in the lines in brackets.
- Email sign up and password reset before launch: do docs/DOMAIN_SWITCH.md 3.3 after buying the domain. If the domain is not ready by about 28 December, launch with Google sign in only.
- Confirm in Supabase > Authentication > URL Configuration that the Site URL and Redirect URLs use the current site address.
- Buy the domain (costs money). Follow docs/DOMAIN_SWITCH.md.
- Add RESEND_API_KEY as a Cloudflare Worker secret once the domain email works, then set CONTACT_EMAIL_LIVE to true.
- Try Google sign in once with an account that is not yours. The provider is on; check the Google consent screen is published, not in testing.

## Next
- Turn on email after the domain: check that joining the waitlist sends the confirmation email with the icon.
- Add Resend back to the privacy page once email is sent (noted in docs/DECISIONS.md).
- Check share previews on LinkedIn and X once the domain is live.
- Delete the old index.html once the domain redirect is done (docs/AUDIT.md).

## Later (not this phase)
- Python, Excel and Business Case tracks.
- Paid plan and the first 100 early access offer.
- AI for Data track (phase 3).

## Dates to watch
- 2027-01-01: daily puzzles start. LAUNCH_DATE in lib/site.ts.
- 2027-02-27: last scheduled puzzle. March puzzles are written and must be approved and loaded before this.

## Done recently
- 2026-12-23: 32 March puzzles written and reviewed, launch posts drafted
- 2026-12-23: password reset, private names, faster pages, domain guide covers account emails
- 2026-12-22: launch check and fixes, icon on the login and signup pages
- 2026-12-21: 28 February puzzles approved and loaded in the live database (PR #24)
- 2026-12-21: bug type spacing rule, 10 days apart (PR #23)
- 2026-12-21: ship-check, ui-shots, puzzle-writer and pr-reporter agents (PR #21)
- 2026-12-21: content-reviewer and next-steps agents (PR #20)
- 2026-12-20: warm dark theme, light by default (PR #19)
- 2026-12-20: Datiz icon and logo (PR #18)
- 2026-12-20: all 30 January puzzles approved and loaded in the live database
