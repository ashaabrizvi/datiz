# Domain move: datizdaily.com

Goal: the site runs on **datizdaily.com**. dailydatiz.com, www.datizdaily.com and the old ashaabrizvi.com/datiz all redirect there with a permanent (308 or 301) redirect.

The code is ready: canonical URLs, sitemap and metadata use `NEXT_PUBLIC_SITE_URL` (default `https://datizdaily.com`), and `next.config.ts` has fallback redirects for the other hosts.

Do the steps in this order. Total time: about 30 minutes plus DNS wait.

## 1. Vercel: add the domains

1. Vercel, open the Datiz project, **Settings > Domains**.
2. Add `datizdaily.com`. Vercel will also offer `www.datizdaily.com`; accept it and choose **redirect www to datizdaily.com**.
3. Add `dailydatiz.com` and set it to **Redirect to `datizdaily.com`** (308). Add `www.dailydatiz.com` the same way.
4. Vercel shows the DNS records each domain needs. Use those exact values in step 2. They usually look like this:

| Domain | Type | Name | Value |
|---|---|---|---|
| datizdaily.com | A | `@` | `76.76.21.21` |
| datizdaily.com | CNAME | `www` | `cname.vercel-dns.com` |
| dailydatiz.com | A | `@` | `76.76.21.21` |
| dailydatiz.com | CNAME | `www` | `cname.vercel-dns.com` |

If Vercel shows a different IP or a project specific CNAME, use what Vercel shows.

## 2. DNS at your registrar

For each domain, at the registrar where you bought it:

1. Delete any existing `A` record on `@` and any `CNAME` on `www` (parking pages often add them).
2. Add the records from the table above.
3. Wait. Usually 5 to 30 minutes, sometimes a few hours. Vercel's Domains page turns green and issues HTTPS automatically.

Alternative: point the domain's nameservers to Vercel (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`). Then Vercel manages DNS for you. Only do this if you do not need email records elsewhere, or you re-create them in Vercel.

## 3. Vercel: environment variables

**Settings > Environment Variables**, for Production (and Preview if you use it):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://datizdaily.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | already set |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | already set |
| `SUPABASE_SECRET_KEY` | Supabase > Project Settings > API Keys > secret key (or the legacy `service_role` key) |
| `RESEND_API_KEY` | from resend.com, see step 6 |
| `EMAIL_FROM` | `Datiz <hello@datizdaily.com>` |
| `ANTHROPIC_API_KEY` | already set, if you set it earlier |

**Without `SUPABASE_SECRET_KEY` the waitlist form will show "Signups are briefly unavailable".** Set it before you merge. Then redeploy.

## 4. Supabase auth URLs

Supabase > **Authentication > URL Configuration**:

- Site URL: `https://datizdaily.com`
- Redirect URLs: add `https://datizdaily.com/**`. Keep `https://datiz4data.vercel.app/**` until the move is done, then you can remove it.

## 5. Google sign in

Google Cloud Console > **APIs & Services > Credentials**, your OAuth client:

- Authorized JavaScript origins: add `https://datizdaily.com`.
- Authorized redirect URIs: no change. It stays `https://xntrkhszdtncdxieivia.supabase.co/auth/v1/callback`.
- **OAuth consent screen**: set the app name to Datiz, the home page to `https://datizdaily.com`, and the privacy policy link to `https://datizdaily.com/privacy` and terms to `https://datizdaily.com/terms`.

## 6. Email: sending and receiving

**Sending (confirmation emails), Resend:**

1. Sign up at resend.com (free tier: 3,000 emails a month).
2. **Domains > Add domain** `datizdaily.com`. Resend gives you 3 or 4 DNS records (SPF `TXT`, DKIM `TXT` or `CNAME`, and an `MX` on a `send` subdomain). Add them at your registrar.
3. When the domain shows Verified, create an API key and put it in Vercel as `RESEND_API_KEY`.

Until the domain is verified, Resend only delivers to your own account email. Signups are still saved; only the confirmation email is skipped.

**Receiving (hello@datizdaily.com):** the contact page and privacy policy use this address. Set up free forwarding to your personal inbox, for example with ImprovMX or Cloudflare Email Routing. Each gives you two `MX` records and one `TXT` record for the root domain. These do not clash with the Resend records, which live on a subdomain.

## 7. Redirect ashaabrizvi.com/datiz

Do this **only after datizdaily.com is live**, so nobody lands on a dead link.

I could not check from here how ashaabrizvi.com is hosted. Pick the case that matches.

**Case A: GitHub Pages from this repo (most likely).** If ashaabrizvi.com is a custom domain on your GitHub Pages user site, then this repo's Pages output appears at ashaabrizvi.com/datiz, and it is the `index.html` at the root of this repo. To check: GitHub, this repo, **Settings > Pages**. If it says "Your site is live at ashaabrizvi.com/datiz", this is your case.

Replace the root `index.html` in this repo with:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Datiz has moved</title>
  <link rel="canonical" href="https://datizdaily.com/">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0; url=https://datizdaily.com/">
  <script>location.replace('https://datizdaily.com/' + location.search + location.hash)</script>
</head>
<body>
  <p>Datiz has moved to <a href="https://datizdaily.com/">datizdaily.com</a>.</p>
</body>
</html>
```

GitHub Pages cannot send a real 301, so this is a client side redirect. Search engines treat it as a move when the canonical tag points to the new site. Tell me when you want this and I will make it a separate commit.

The old address ashaabrizvi.github.io/datiz will follow automatically, since it already redirects to ashaabrizvi.com/datiz.

**Case B: your personal site is on Vercel or Netlify.** Add a redirect rule in that site's project (not this one):

- Vercel (`vercel.json` in the personal site repo):
  ```json
  { "redirects": [
    { "source": "/datiz", "destination": "https://datizdaily.com/", "permanent": true },
    { "source": "/datiz/:path*", "destination": "https://datizdaily.com/:path*", "permanent": true }
  ] }
  ```
- Netlify (`_redirects` file):
  ```
  /datiz         https://datizdaily.com/        301!
  /datiz/*       https://datizdaily.com/:splat  301!
  ```

**Case C: a site builder (Framer, Webflow, Squarespace, WordPress).** Use its redirects setting: from `/datiz` to `https://datizdaily.com`, type 301.

## 8. Check

- `https://datizdaily.com` loads with a padlock.
- `https://dailydatiz.com/privacy` ends up on `https://datizdaily.com/privacy`.
- `https://www.datizdaily.com` ends up on `https://datizdaily.com`.
- Join the waitlist with your own email: you see the success message, the row appears in Supabase `waitlist`, and the confirmation email arrives.
- Sign in with Google works on datizdaily.com.
