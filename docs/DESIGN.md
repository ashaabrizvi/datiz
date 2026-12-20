# Datiz design system

Calm, plain, readable. Two themes: **Sunrise** (light) and **Ink** (dark).
Every session that touches UI follows this file.

## Where things live

- Tokens: `app/globals.css`. The only place hex values are allowed in `app/` and `components/`.
- Tailwind names: the `@theme inline` block maps each token to a utility, for example `bg-card`, `text-muted`, `border-control`, `border-border`, `text-success`, `text-error`, `text-streak`, `outline-focus`, `rounded-control`, `rounded-card`, `font-display`.
- Theme logic: `lib/theme.ts`, `components/theme/`.
- Icons that go with state words: `components/ui/Icons.tsx`.
- Social image colours: `lib/og/colors.ts` (copied from Sunrise, checked by a test).
- Checks: `tests/theme.test.ts` runs before every build (`prebuild`). It fails the build if a pair below is under its minimum, if the themes define different tokens, if the two Ink blocks differ, or if a hex or rgb colour shows up in `app/` or `components/`.

## Tokens

| Token | Sunrise | Ink | Use |
|---|---|---|---|
| `--bg` | `#FFF5EE` | `#1A1310` | Page, code blocks, browser bar (`theme-color`) |
| `--card` | `#FFFFFF` | `#241A15` | Cards, options, inputs, bottom nav |
| `--text` | `#2B1D17` | `#FFF5EE` | Body text, progress fill, today ring |
| `--muted` | `#6B5448` | `#C4B1A5` | Secondary text, line numbers, inactive nav |
| `--accent` | `#C93C22` | `#F27A5E` | Main action, links, selected answer only |
| `--on-accent` | `#FFFFFF` | `#1A1310` | Text on the main action |
| `--control` | `#8F7466` | `#8F796D` | Borders of options, inputs, outline buttons (3:1) |
| `--border` | `#E8D5C6` | `#3D2E26` | Card edges and dividers. Decorative only |
| `--success` | `#1E6B3D` | `#7EE2A8` | "Correct" result line, done items |
| `--error` | `#B3261E` | `#FFA198` | Wrong answer outline and word, form errors |
| `--streak` | `#8A5200` | `#F2C46D` | Streak number, done-day dots |
| `--focus` | `#2F4FBF` | `#9EC5FF` | Keyboard focus ring (3px) |
| `--chip` | `#9C2E18` | `#FFF5EE` | Outlined chip text |
| `--scrim` | warm 45% | warm near black 70% | Behind the phone menu |

To add a colour: add it to **all three** blocks in `globals.css`, map it in `@theme inline`, add its pairs to `lib/design/contrast.ts`, run the tests. If a pair fails, change the token, not the test.

## Type

Loaded with `next/font` in `app/layout.tsx`.

- **Fraunces** 600/700 (`font-display`): greeting, challenge titles, result lines, logo.
- **DM Sans** 400 to 700 (`font-sans`, the default): all UI text. Inputs use 16px so phones do not zoom.
- **IBM Plex Mono** 400/600 (`font-mono`): code and tables.

## Shape and components

- **Radius**: 10px (`rounded-control`) for options, inputs and buttons. 14px (`rounded-card`) for cards. No pills, no shadows.
- **Cards**: solid `bg-card`, 1px `border-border`.
- **Buttons** (`components/ui/Button.tsx`, `buttonClass()` for links): at least 48px tall. Primary is `bg-accent text-on-accent`, one per screen. Outline is `border-control bg-card`.
- **Inputs**: 48px, `border-control`, label above, error below with an icon in `--error`.
- **Chips** (`Badge`): outlined, `border-control`, `text-chip`. No fill.
- **Options** (`OptionButton`): one tap answers.
  - Idle: 1px `border-control` on `bg-card`.
  - Selected, checking or correct: 2px `border-accent` plus a check and a word ("Your pick", "Correct").
  - Wrong pick: 2px `border-error` plus a cross and "Not this".
  - Other options after answering: muted text.
- **Result**: "Correct" with a check in `--success`, or "Not quite" with a cross in `--error`. Wrong answers show what was picked, the fix and why. The main button ("Next challenge") sticks above the phone nav.
- **Streak**: plain text, the number in `--streak` ("12-day streak"). Week dots: done is a `--streak` fill with a check, not done is a `--control` outline, today has a `--text` ring. Missed days look like future days: no shaming.
- **Nav**: active item has a 2px accent bar plus bold text and `aria-current`. Tap targets 48px or more.
- **Loading**: static skeleton blocks (`components/ui/Skeleton.tsx`) in each signed-in route's `loading.tsx`.
- **Errors**: `app/(app)/error.tsx` for a failed page; inline alerts keep the learner's input.

## Themes

- Default is **Light** (Sunrise) until the user picks something. Settings has Auto (follows the device), Light, Dark (Ink). The header button flips Light and Dark.
- Stored in `localStorage` (`datiz-theme`) and, when signed in, `profiles.theme_pref`.
- **No flash**: an inline script at the start of `<body>` sets `<html data-theme>` before paint, then writes `<meta name="theme-color">` from `--bg`. With no attribute, CSS follows the device.

## Rules

1. Every colour comes from tokens. No hex, rgb or named colours in components.
2. Text at least 4.5:1 on `bg` and `card`. Borders, rings and icons that carry meaning at least 3:1. Both themes.
3. Never colour alone. Pair it with an icon and a word.
4. Motion only for a check, the streak pulse or a result, always under 0.5s: `.anim-fade-in` 240ms, `.anim-pulse` 400ms once. `prefers-reduced-motion` turns it off.
5. Copy is short and plain. Say what went wrong and how to fix it. No em dashes.
