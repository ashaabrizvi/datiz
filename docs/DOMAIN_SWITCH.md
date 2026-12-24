# Moving Datiz to datizdaily.com

Today the site runs at https://datiz.ashaabrizvi11.workers.dev on Cloudflare Workers, deployed from `main` by Workers Builds. This guide moves it to **datizdaily.com**, with **dailydatiz.com** redirecting to it, and turns on email.

Steps marked **You** need your login or cost money. Steps marked **Claude** are code changes made in a pull request for you to merge.

Nothing here touches Supabase data or the Worker secrets you already set.

## Before you start

- Budget: buying a domain costs money every year. Cloudflare Registrar sells at cost with no markup; check the price at checkout. Everything else in this guide is free on the plans you use now.
- Order: Parts 1 and 2 first, then 3.2 and 3.3. Email sign up does not work for the public until 3.3 is done.
- Time: about 45 minutes of your time, plus up to a few hours of waiting for DNS and email checks.

## Part 1: get the domain

### 1.1 Buy it (You)

Easiest: Cloudflare dashboard > **Domain Registration > Register Domains**, search `datizdaily.com`, buy. The domain is then already a Cloudflare zone with active DNS, so skip 1.2.

Optional: buy `dailydatiz.com` the same way if you want people who type it backwards to land on Datiz.

### 1.2 Only if you bought it somewhere else (You)

Cloudflare dashboard > **Add a domain** > `datizdaily.com` > Free plan. Cloudflare shows two nameservers. At the shop where you bought the domain, replace its nameservers with those two. Wait until Cloudflare marks the domain **Active** (minutes to a day).

## Part 2: point the domain at the Worker

### 2.1 Attach the custom domains (Claude)

Tell Claude "the domain is active". Claude adds this to `wrangler.jsonc` in a PR:

```jsonc
"routes": [
  { "pattern": "datizdaily.com", "custom_domain": true },
  { "pattern": "www.datizdaily.com", "custom_domain": true }
  // plus dailydatiz.com and www.dailydatiz.com if you bought it
]
```

When you merge, the next deploy attaches the domains. Cloudflare creates the DNS records and the HTTPS certificate by itself. Keeping this in code means a deploy never drops a domain that was only added by hand.

If a domain already has a DNS record for `@` or `www` (some registrars add a parking page), delete that record first in **DNS > Records**, or the attach fails. Ask before deleting anything you did not create.

### 2.2 Set the site address (You)

Workers & Pages > **datiz** > Settings > **Build** > **Build variables and secrets** (not the runtime Variables and secrets):

- `NEXT_PUBLIC_SITE_URL` = `https://datizdaily.com`

Then **Deployments > Retry build** (or merge any PR). This value is baked in at build time, so it only takes effect after a new build.

What it changes on its own: canonical links, the sitemap, robots.txt, social image links, and the redirects in `next.config.ts`. Requests to `www.datizdaily.com`, `dailydatiz.com` and `www.dailydatiz.com` get a permanent redirect to `https://datizdaily.com`.

### 2.3 Sign-in addresses (You)

Supabase > project `datiz` > **Authentication > URL Configuration**:

- Site URL: `https://datizdaily.com`
- Redirect URLs: add `https://datizdaily.com/**`. Keep `https://datiz.ashaabrizvi11.workers.dev/**` until Part 4 is done.

Google Cloud Console > APIs & Services > Credentials > your OAuth client:

- Authorized JavaScript origins: add `https://datizdaily.com`.
- Authorized redirect URIs: no change. Google sends people back to Supabase, not to Datiz.

### 2.4 Check (You, then Claude)

On your phone and laptop:

1. https://datizdaily.com loads with a padlock. Answer the sample challenge.
2. https://www.datizdaily.com and https://dailydatiz.com end up on https://datizdaily.com.
3. Sign in with Google. You should land on the dashboard at datizdaily.com, not workers.dev.
4. From 1 January, answer the day's puzzle wrong and tap **Explain it another way**.

Then ask Claude to check the Supabase auth logs and the Worker logs for errors.

## Part 3: email

Three jobs: receiving mail at `hello@datizdaily.com`, sending the waitlist confirmation, and sending the account emails (confirm your address, reset your password).

### 3.1 Receive mail (You)

Cloudflare > datizdaily.com > **Email > Email Routing** > Get started.

1. Add your personal address as the destination and click the link Cloudflare emails you.
2. Create the address `hello@datizdaily.com` forwarding to it.
3. Let Cloudflare add its MX and SPF records when it offers.

Test: send a mail to hello@datizdaily.com from another account. It should arrive in your personal inbox.

### 3.2 Send mail (You)

Datiz sends with Resend.

1. resend.com > **Domains > Add domain** > `datizdaily.com`.
2. Copy the DNS records Resend shows into Cloudflare > DNS > Records, exactly as named. Its MX and SPF records sit on the `send` subdomain and its DKIM record under `resend._domainkey`, so they do not clash with Email Routing on the main domain. Set each one to **DNS only** (grey cloud).
3. Wait for Resend to show **Verified**.
4. Create an API key with **sending access** only.
5. Workers & Pages > datiz > Settings > **Variables and secrets** (runtime):
   - `RESEND_API_KEY`: type **Secret**, paste the key there. Never in chat, never in git.
   - `EMAIL_FROM`: type Text, `Datiz <hello@datizdaily.com>`

Waitlist confirmations start as soon as the key is there, so tell Claude first: the privacy page should list Resend by then.

Test: join the waitlist with a fresh address. The confirmation should arrive within a minute. Ask Claude to check the Worker logs if it does not.

### 3.3 Account emails (You)

Supabase sends the account emails. Until this step, it only sends to members of your own Supabase team, so nobody else can finish an email sign up or reset a password.

1. Resend > **API Keys**: create a second key, sending access only, named `supabase`. Keep it separate from the one in 3.2 so you can replace either one alone.
2. Supabase > project `datiz` > **Authentication > Emails > SMTP Settings** > turn on custom SMTP:
   - Sender email: `hello@datizdaily.com`
   - Sender name: `Datiz`
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: the `supabase` key. Paste it there only, never in chat.
3. Supabase > **Authentication > Rate Limits**: emails start at 30 an hour. Raise it before you post about the launch, or sign ups past 30 in an hour will fail. Check your Resend plan's daily limit too.
4. Resend > the domain's settings: keep click tracking off. It rewrites links and can break the ones in account emails.

The email forms are hidden until `EMAIL_AUTH_LIVE` is true (see 3.4). Ask Claude to turn them on, then test at once, using an address that is not on your Supabase team:

1. Sign up with email. The confirmation arrives, and its link lands on the dashboard.
2. Sign out, tap **Forgot your password?**, and open the link in the same browser. You should be able to choose a new password.

### 3.4 Show the address on the site (Claude)

When 3.1 works, tell Claude "email works". Claude opens one PR that:

- sets `CONTACT_EMAIL_LIVE = true` in `lib/contact.ts`, so the address returns on the contact, privacy and terms pages;
- once 3.3 is tested, sets `EMAIL_AUTH_LIVE = true` in `lib/features.ts`, so email sign up, email sign in and password reset return;
- adds Resend (waitlist and account emails) and Cloudflare Email Routing to the privacy policy's list of providers, worded to match what is switched on.

### 3.5 Turn on the daily email (You, then Claude)

Do this only after a waitlist confirmation has arrived in your inbox (3.2).

1. Check your Resend plan's daily and monthly limits (You). Each player who turns on the email can get one a day, and waitlist and account emails may count towards the same limit. A bigger plan costs money, so decide this before you turn it on.
2. Tell Claude "turn on the daily email". Claude checks that migration 020 is live, then opens a PR that sets `DAILY_REMINDER_LIVE = true` in `lib/features.ts`, updates the test that says it is off, and sets the date on the privacy page. The words on the privacy page and in Settings change by themselves.
3. Turn it on for your own account in Settings, and do not play the next morning (You). One email should arrive a little after 8. Open it, then tap **Stop these emails**. Settings should then say Off.
4. Look at the first runs in Workers & Pages > datiz > **Observability** (Claude). Each run logs how many emails went out and holds no addresses. A failed run shows as an error.

To stop all daily emails quickly, set the switch back to `false`. Stop links in emails already sent keep working.

## Part 4: tidy up

### 4.1 One public address (Claude)

Claude adds `datiz.ashaabrizvi11.workers.dev` to the redirect list in `next.config.ts`, so old links forward to datizdaily.com and search engines see one site. Your Google sign-in keeps working because Supabase redirects to the domain from 2.3.

After that has been live for a week with no problems, remove the workers.dev entry from Supabase Redirect URLs (You).

### 4.2 Search (optional, You)

Google Search Console > Add property > Domain > `datizdaily.com`. It gives a TXT record; add it in Cloudflare DNS. Then submit `https://datizdaily.com/sitemap.xml`.

## If something goes wrong

| What you see | Likely cause | Fix |
|---|---|---|
| Custom domain attach fails | An old `@` or `www` record exists | Remove it in DNS (2.1), redeploy |
| Site loads but links still say workers.dev | Build ran before 2.2 | Retry the build |
| Google sign-in lands on workers.dev or errors | Supabase Site URL or Redirect URLs not updated | Redo 2.3 |
| Redirect loop | A Page Rule or proxy setting fighting the Worker | Ask Claude to read the zone settings |
| Sign up or reset email never arrives | SMTP not saved, or the hourly limit was reached | Check 3.3, then ask Claude to read the Supabase auth logs |
| Email link goes to the wrong site or fails | Redirect URLs do not include the site | Redo 2.3 |
| Waitlist works but no email | Resend not verified, or the key is missing | Check 3.2, then the Worker logs |

## Undo

- Domain trouble: remove the `routes` block from `wrangler.jsonc` (revert Claude's PR). The workers.dev address keeps working throughout.
- Address trouble: set `NEXT_PUBLIC_SITE_URL` back to `https://datiz.ashaabrizvi11.workers.dev` and rebuild.
