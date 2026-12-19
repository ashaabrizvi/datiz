> **Out of date.** Datiz no longer runs on Netlify or Vercel; it runs on Cloudflare Workers (see `docs/CLOUDFLARE_AUDIT.md`). The Netlify and Vercel steps below no longer apply. The domain steps will be rewritten for Workers in `docs/DOMAIN_SWITCH.md`. Kept for history.

# Hosting and domain: Netlify + Cloudflare

- **Hosting:** Netlify project `datiz` (https://app.netlify.com/projects/datiz), built from the `main` branch of this repo.
- **DNS and email forwarding:** Cloudflare.
- **Canonical address:** https://datizdaily.com. dailydatiz.com, www.datizdaily.com and the old ashaabrizvi.com/datiz all send people there.

Until the domain is live, the site runs at https://datiz.netlify.app.

Already done for you: the Netlify project exists, production is public, preview deploys need your Netlify login, and these variables are set: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable key), `NEXT_PUBLIC_SITE_URL` (`https://datiz.netlify.app` for now), `EMAIL_FROM`.

## Part 1: get the site live on Netlify (about 10 minutes)

### 1.1 Remove Vercel

1. Delete the Vercel project `datiz`: https://vercel.com/ashaabrizvis-projects/datiz/settings (bottom of the page, Delete Project). If you still see a project called `datiz-u75j` anywhere, delete it too.
2. Stop Vercel from watching the repo: GitHub > your avatar > **Settings > Applications > Installed GitHub Apps > Vercel > Configure**. Remove `datiz` from the repository list, or uninstall the app if you do not use Vercel for anything else.

### 1.2 Connect the repo to Netlify

1. Open https://app.netlify.com/projects/datiz.
2. **Project configuration > Build & deploy > Continuous deployment > Link repository**. Choose GitHub, then `ashaabrizvi/datiz`.
3. Branch to deploy: `main`. Build settings come from `netlify.toml` in the repo, so leave the fields as detected (`npm run build`, publish `.next`).

### 1.3 Add the secret variables

**Project configuration > Environment variables > Add a variable.** For each one, tick **Contains secret values** and leave scopes on All.

| Name | Where to get it | Needed for |
|---|---|---|
| `SUPABASE_SECRET_KEY` | Supabase > Project Settings > API Keys > **Secret keys** (or the legacy `service_role` key) | Waitlist, analytics, answering questions. **Required.** |
| `ANTHROPIC_API_KEY` | console.anthropic.com > API Keys | "Explain my mistake" button |
| `RESEND_API_KEY` | resend.com, after Part 3 | Waitlist confirmation email. Optional for now. |

### 1.4 Deploy

**Deploys > Trigger deploy > Deploy project.** Wait for "Published" (2 to 4 minutes). Open https://datiz.netlify.app.

Variables only reach the site on the next deploy. Whenever you add or change one, trigger a deploy again.

### 1.5 Supabase sign in URLs

Supabase > **Authentication > URL Configuration**:

- Site URL: `https://datiz.netlify.app` for now (change to `https://datizdaily.com` in Part 2).
- Redirect URLs: add `https://datiz.netlify.app/**`. Remove the old `vercel.app` entries.

### 1.6 Google sign in

Google Cloud Console > **APIs & Services > Credentials**, your OAuth client:

- Authorized JavaScript origins: add `https://datiz.netlify.app`. Remove the `vercel.app` ones.
- Authorized redirect URIs: no change (`https://xntrkhszdtncdxieivia.supabase.co/auth/v1/callback`).

### 1.7 Check

- https://datiz.netlify.app loads. Solve the challenge and join the waitlist with your own email. You should see the success message. Ask Claude to confirm the row and events in Supabase.
- Sign in with Google, answer one question, and check that your XP goes up on the dashboard.

## Part 2: domains on Cloudflare

Do this for **datizdaily.com** and **dailydatiz.com**.

### 2.1 Put both domains on Cloudflare

If you bought them at Cloudflare, skip this. Otherwise: Cloudflare dashboard > **Add a domain**, choose the Free plan, then at your registrar replace the nameservers with the two Cloudflare gives you. It can take up to a few hours to switch.

### 2.2 Add the domains in Netlify

Netlify > datiz > **Domain management > Add a domain**:

1. Add `datizdaily.com`. When Netlify asks, choose **Add domain** (not Netlify DNS, since Cloudflare holds DNS). Set it as the **primary domain**. Netlify adds `www.datizdaily.com` and redirects it to the apex automatically.
2. Add `dailydatiz.com` as a **domain alias**. Add `www.dailydatiz.com` as an alias too. The app sends both to datizdaily.com with a permanent redirect (`next.config.ts`).

### 2.3 DNS records in Cloudflare

Cloudflare > the domain > **DNS > Records**. Delete any old `A`, `AAAA` or `CNAME` records on `@` and `www` first.

For datizdaily.com:

| Type | Name | Target | Proxy status |
|---|---|---|---|
| CNAME | `@` | `datiz.netlify.app` | **DNS only** (grey cloud) |
| CNAME | `www` | `datiz.netlify.app` | **DNS only** (grey cloud) |

For dailydatiz.com: the same two records, also pointing at `datiz.netlify.app`, also DNS only.

Cloudflare allows a CNAME on `@` (it flattens it). Keep the cloud **grey**: with the orange proxy on, Netlify cannot issue the HTTPS certificate and you get redirect loops. You can revisit the proxy later; it is not needed.

### 2.4 HTTPS

Back in Netlify > **Domain management > HTTPS**. Once DNS resolves (minutes to an hour), click **Verify DNS configuration**, then **Provision certificate** if it has not started on its own.

### 2.5 Switch the site to the new address

1. Netlify variable `NEXT_PUBLIC_SITE_URL` = `https://datizdaily.com`, then trigger a deploy.
2. Supabase Site URL = `https://datizdaily.com`, and add `https://datizdaily.com/**` to Redirect URLs.
3. Google: add `https://datizdaily.com` to Authorized JavaScript origins. On the **OAuth consent screen**, set the app name to Datiz, the home page to `https://datizdaily.com`, privacy policy `https://datizdaily.com/privacy`, terms `https://datizdaily.com/terms`.

## Part 3: email with Cloudflare and Resend

### 3.1 Receive mail at hello@datizdaily.com (free)

Cloudflare > datizdaily.com > **Email > Email Routing > Get started**. Create the address `hello@datizdaily.com` and set your personal inbox as the destination. Cloudflare adds the `MX` and `TXT` records for you. Verify the destination email when Cloudflare sends you a link.

### 3.2 Send confirmation emails (Resend, free up to 3,000 a month)

1. resend.com > **Domains > Add domain** > `datizdaily.com`. If Resend offers **Sign in to Cloudflare** for automatic setup, use it. Otherwise copy each record it shows into Cloudflare DNS, all with proxy **DNS only**. They sit on the `send` and `resend._domainkey` names, so they do not clash with Email Routing.
2. When Resend shows **Verified**, create an API key, add it in Netlify as `RESEND_API_KEY` (secret), and trigger a deploy.

Until this is done, signups are still saved; only the confirmation email is skipped.

## Part 4: redirect ashaabrizvi.com/datiz

Confirmed: ashaabrizvi.com/datiz is GitHub Pages serving `index.html` from the root of this repo. That old page does not save emails.

Once datizdaily.com is live (Part 2 done), ask Claude to replace the root `index.html` with this redirect page:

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

GitHub Pages cannot send a real 301, so this is a client side redirect; the canonical tag tells search engines about the move. The old github.io address follows automatically, since it already redirects to ashaabrizvi.com/datiz.

## Part 5: final checks

- `https://datizdaily.com` loads with a padlock.
- `https://www.datizdaily.com` and `https://dailydatiz.com/privacy` end up on `https://datizdaily.com` (and `/privacy`).
- Waitlist signup works and the confirmation email arrives.
- Email to hello@datizdaily.com reaches your inbox.
- Google sign in works on datizdaily.com.
