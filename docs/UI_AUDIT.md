# UI audit: palette and polish

Branch `ui/palette-and-polish`, cut from `main`. The Cloudflare move branch is not merged yet, so this branch only touches UI files. It does not touch `lib/site.ts`, `next.config.ts`, `package.json`, hosting config, Supabase, auth logic, `/api/*` or the database.

## Where things live today

- Tokens: `app/globals.css`. Sunrise in `:root`, Dusk twice (Auto block and `data-theme="dark"` block), Tailwind names in `@theme inline`.
- Theme logic: `lib/theme.ts` (init script, apply, read, resolve), `components/theme/` (toggle, settings, sync hook).
- Contrast: `lib/design/contrast.ts` (WCAG helpers and the pair list), `tests/theme.test.ts`.
- Fonts: `app/layout.tsx` via `next/font` (Fraunces, DM Sans, IBM Plex Mono).
- Shared UI: `components/ui/` (Button, Card, Input, Badge).
- Spec: `docs/DESIGN.md`.

## Problems found

- Old palette: coral accent `#D4442B` and Dusk purple. Tinted panels everywhere (chip fill, success fill, panel header fill, streak pill).
- Pill buttons and 20px cards. Option and input borders use the decorative border, which is under 3:1 on the card.
- Focus ring uses the accent, not a separate focus colour.
- No `theme-color` meta.
- Quiz needs two taps (pick, then "Check answer"). Same on the landing sample.
- Wrong answers are shown mostly by colour on the app challenge screen.
- No loading skeleton for the challenge, dashboard or profile pages.
- Errors on login and signup render in muted text with no icon.
- Track colours (blue, purple, green, brown) add a second and third accent.
- Streak uses a fire emoji pill; leaderboard uses medal emoji and a tinted "you" row.
- Hero is tall: the sample challenge sits below the fold at 1280x720 and on a 390px phone.
- All four tracks look live on the landing page; only SQL is.
- Footer shows `hello@datizdaily.com`, a domain that is not owned yet.
- No OG or Twitter image.
- Header theme toggle and phone menu button are 40px, under the 48px target.

## Files to change

Tokens and theme
- `app/globals.css`: new Sunrise and Ink tokens, control and soft borders, focus ring, radii 10px and 14px, motion under 0.5s.
- `lib/theme.ts`: rename Dusk to Ink in comments, add theme-color handling to the init script and to `applyThemePref`.
- `app/layout.tsx`: theme-color meta, `summary_large_image` Twitter card.
- `components/theme/ThemeSettings.tsx`, `ThemeToggle.tsx`: Ink label, 48px targets, restrained selected state.
- `components/theme/useTheme.ts`: keep theme-color in step when Auto follows the device. No DB change.

Contrast test
- `lib/design/contrast.ts`: new pair list.
- `tests/theme.test.ts`: Sunrise and Ink, the required pairs, borders 3:1, focus 3:1.

Shared components
- `components/ui/Button.tsx`, `Card.tsx`, `Input.tsx`, `Badge.tsx`.

Challenge flow
- `components/challenge/QuizFlow.tsx`: one tap answering, outline plus icon plus word for right and wrong, kind feedback with the fix, sticky main button on phones, keep the answer when a request fails.
- `components/challenge/StreakRow.tsx`, `ChallengeScreen.tsx`, `Greeting.tsx`.
- New `app/(app)/challenge/loading.tsx`, `app/(app)/dashboard/loading.tsx`, `app/(app)/profile/loading.tsx`, `app/(app)/leaderboard/loading.tsx`, plus a shared skeleton.

Signed-in screens
- `app/(app)/dashboard/page.tsx`, `profile/page.tsx`, `leaderboard/page.tsx`, `settings/page.tsx`. Markup and classes only; the Supabase queries stay as they are.
- `components/dashboard/StreakCalendar.tsx`, `components/nav/TopNav.tsx`, `components/nav/BottomNav.tsx`.

Auth screens (styling only)
- `app/(auth)/login/page.tsx`, `app/(auth)/signup/page.tsx`: labels tied to inputs, error with icon and error colour. Auth calls unchanged.

Landing
- `app/page.tsx`: smaller hero, "Coming soon" tracks, product visual, restrained AI Review section.
- `components/marketing/FirstChallenge.tsx`: one tap answering, solid option fill, control border, honest label.
- `components/marketing/SiteChrome.tsx`: footer without the email, 48px header targets.
- `components/marketing/EarlyAccessForm.tsx`: error colour and icon.
- `app/contact/page.tsx`: same email question as the footer (see below).
- New `app/opengraph-image.tsx` and `app/twitter-image.tsx`.
- `lib/firstChallenge.ts`: label text only.

Docs
- `docs/DESIGN.md`, `docs/DECISIONS.md`, `docs/ui-shots/`.

## Not touched

`lib/site.ts` (the Cloudflare branch edits it), `next.config.ts`, `wrangler.jsonc`, `open-next.config.ts`, `package.json`, `proxy.ts`, `lib/supabase/*`, `lib/ai/*`, `app/api/*`, `supabase/*`.
