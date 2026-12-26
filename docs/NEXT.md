# What next
Updated 2026-12-26

## Now (at most 3, in order)
1. Test Google sign in with an account that is not yours. Why: it is the only way to sign up at launch. Done when: a second person lands on the dashboard.
2. Buy the Datiz domain and set up its email. Why: the contact page, waitlist emails and share links all wait on it. Done when: datizdaily.com serves the site and mail to the contact address arrives.
3. Run query 1 in docs/METRICS.md once a week from 1 January. Why: it shows if players come back. Done when: you have read it on 9 January after 5:30 pm India time, the first day it has a return rate. Target for 31 January: 300 players, 25% back within 7 days.

## Waiting on the owner
- Edit the launch posts in docs/LAUNCH_POSTS.md. Only you can fill in the lines in brackets.
- Account emails: do docs/DOMAIN_SWITCH.md 3.3 after buying the domain. Until then the site offers Google sign in only.
- A way for people to contact you: either the domain inbox (DOMAIN_SWITCH 3.1) or another inbox you are happy to show. The privacy page sends delete requests to the contact page, which has no address yet.
- Confirm in Supabase > Authentication > URL Configuration that the Site URL and Redirect URLs use the current site address.
- Buy the domain (costs money). Follow docs/DOMAIN_SWITCH.md.
- Add RESEND_API_KEY as a Cloudflare Worker secret once the domain email works, then set CONTACT_EMAIL_LIVE to true.
- Try Google sign in once with an account that is not yours. The provider is on; check the Google consent screen is published, not in testing.

## Next
- Turn on the daily email once the domain email works (DOMAIN_SWITCH 3.5). Migration 020 is live. Needs a look at the Resend plan limits first.
- Practice is open with 10 SQL questions. The 16 Python, Excel and Business Case questions wait for their tracks: add a track to PRACTICE_TRACKS in lib/practice.ts to open it.
- When account emails work (DOMAIN_SWITCH 3.3), set EMAIL_AUTH_LIVE to true in lib/features.ts.
- Turn on email after the domain: check that joining the waitlist sends the confirmation email with the icon.
- Add Resend back to the privacy page once email is sent (noted in docs/DECISIONS.md).
- Check share previews on LinkedIn and X once the domain is live.
- Delete the old index.html once the domain redirect is done (docs/AUDIT.md).

## Later (not this phase)
- After sign in, return people to the page they wanted (Practice sends them to Progress today).
- Python, Excel and Business Case tracks.
- Paid plan and the first 100 early access offer.
- AI for Data track (phase 3).

## Dates to watch
- 2026-12-31: last day to get the return count live. It cannot be added afterwards.
- 2027-01-01: daily puzzles start. LAUNCH_DATE in lib/site.ts. Post the link after 5:30 am India time. Before that, the preview still says "Daily puzzles launch 1 January".
- 2027-01-02: first card at /daily-card to post on LinkedIn, after 13:30 India time.
- 2027-01-09: first puzzle page that shows its answer openly (puzzle 1). Check it loads.
- 2027-03-31: last scheduled puzzle. April puzzles must be loaded before this.

## Done recently
- 2026-12-26: launch-day rehearsal passed, and links to Practice on the home page and under the daily puzzle
- 2026-12-25: Practice opened with 10 SQL questions, only the daily puzzle changes a streak (PR #36, #37)
- 2026-12-24: docs/METRICS.md, and a private count of returning players
- 2026-12-24: daily email built, switched off (DAILY_REMINDER_LIVE, migration 020)
- 2026-12-24: a public page for each past puzzle, listed in the sitemap
- 2026-12-24: past puzzles from the last 7 days, and the late answer rule (migration 019)
- 2026-12-24: share card after answering, and /daily-card for posting yesterday's puzzle (PR #31)
- 2026-12-24: new headline, "AI wrote the query. Find the mistake." (PR #30)
- 2026-12-23: launch review of the whole site and its fixes (PR #29)
- 2026-12-23: 32 March puzzles approved and loaded in the live database, launch posts drafted (PR #28)
- 2026-12-23: password reset, private names, faster pages, domain guide covers account emails
- 2026-12-22: launch check and fixes, icon on the login and signup pages
- 2026-12-21: 28 February puzzles approved and loaded in the live database (PR #24)
- 2026-12-21: bug type spacing rule, 10 days apart (PR #23)
- 2026-12-21: ship-check, ui-shots, puzzle-writer and pr-reporter agents (PR #21)
- 2026-12-21: content-reviewer and next-steps agents (PR #20)
- 2026-12-20: warm dark theme, light by default (PR #19)
- 2026-12-20: Datiz icon and logo (PR #18)
- 2026-12-20: all 30 January puzzles approved and loaded in the live database
