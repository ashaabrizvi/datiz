# Datiz design system

Warm, human, calm. Two themes: **Sunrise** (light, the default look) and **Dusk** (dark).
Every session that touches UI follows this file.

## Where things live

- Tokens: `app/globals.css`. This is the only place hex values are allowed.
  The one exception is `themeColor` in `app/layout.tsx`, which browsers need as a literal; a test checks it matches `--bg`.
- Tailwind names: the `@theme inline` block in `globals.css` maps each token to a utility, for example `bg-card`, `text-muted`, `border-border`, `bg-accent`, `text-on-accent`, `shadow-card`, `rounded-card`, `font-display`.
  Tailwind v4 has no `tailwind.config` file; the theme block is the config.
- Theme logic: `lib/theme.ts`, `components/theme/`.
- Checks: `tests/theme.test.ts` (both themes define the same tokens, Dusk blocks match, contrast floor, no hex or rgb colors in `app/` or `components/`).

## Tokens

| Token | Sunrise | Dusk | Use |
|---|---|---|---|
| `--bg` | `#FFF5EE` | `#1C1B2E` | Page background, code editor body |
| `--card` | `#FFFFFF` | `#272540` | Cards, bottom nav |
| `--border` | `#F3DFD0` | `#38365A` | 1px borders (decorative) |
| `--text` | `#3A2A24` | `#F1ECE6` | Body text |
| `--muted` | `#7A6258` | `#B3ADC4` | Secondary text, line numbers, inactive nav |
| `--accent` | `#D6452B` | `#FFB48A` | Primary buttons, active nav, today ring, focus ring, logo |
| `--on-accent` | `#FFFFFF` | `#2A1A10` | Text on accent |
| `--chip-bg` | `#FFE3D6` | `#34325A` | Chips, selected option, active desktop nav link |
| `--chip-text` | `#9C2E18` | `#C9D3FF` | Text on chips |
| `--streak` | `#E8A33D` | `#FFC857` | Done days in the streak row |
| `--on-streak` | `#3A2A24` | `#2A1A10` | Check mark inside done days (added) |
| `--streak-pill-bg` | `#FFF0D6` | `#4A3A1A` | Streak pill |
| `--streak-pill-text` | `#7A4A00` | `#FFD98A` | Streak pill text |
| `--success-bg` | `#E6F3E8` | `#1F3B31` | Correct result card, correct option |
| `--success-text` | `#1E6B3A` | `#8FE0B5` | Correct result line |
| `--panel-header` | `#FBEADD` | `#201F38` | Editor header bar, nudge panel, hover fill |
| `--dot-empty` | `#F6E5D8` | `#38365A` | Days not done (past or future) |
| `--track-sql/python/excel/biz` | darker tints | pastel tints | Track labels on profile and progress (added) |
| `--scrim` | warm 40% | deep 60% | Behind the phone menu (added) |
| `--card-shadow` | soft shadow | `none` | Cards. Light mode only |

To add a color: add the token to **both** themes (all three blocks in `globals.css`), map it in `@theme inline`, add its pairs to `lib/design/contrast.ts`, run the tests.

## Type

Loaded with `next/font` in `app/layout.tsx`.

- **Fraunces** 600/700 (`font-display`): greeting, challenge titles, result lines, logo.
- **DM Sans** 400/500/600/700 (`font-sans`, the default): all UI text.
- **IBM Plex Mono** 400/600 (`font-mono`): code, schemas, result tables, file names.

## Shape and components

- **Cards**: `rounded-card` (20px), 1px `border-border`, `shadow-card` (shows in Sunrise only).
- **Buttons**: pills. Main actions are 50px high (`Button size="lg"`). Primary is `bg-accent text-on-accent`. Secondary is an outlined pill on `bg-card`.
- **Chips**: `rounded-full bg-chip-bg text-chip-text`, 12px semibold.
- **Streak row**: a pill ("Day 12. Steady wins.") and seven dots, Monday to Sunday.
  - Done days use `--streak` with a check mark.
  - Today has a 2px `--accent` ring.
  - Other days use `--dot-empty`. Missed days look the same as future days: no shaming.
  - Each dot has a screen reader label: "Wednesday, today, done".
- **Query editor**: a `panel-header` bar with the file name in mono, then a body on `--bg` with line numbers in `--muted`.
- **Options**: radio cards. Selected options use `border-accent bg-chip-bg` plus a filled radio dot. After checking, the right option shows "✓ Correct answer" on `--success-bg`, and the learner's wrong pick shows "Your pick".
- **Result card**:
  - Correct: `bg-success-bg`, "✓ Nice work. Clean answer."
  - Wrong: neutral card with "↺ Not this one. Good catch to learn from.", the answer, and a "Need a nudge?" button.
  - **Never red for wrong answers.**
- **Bottom nav** (phones, signed in): Today, Progress, Ranks, Profile. Each has an icon and a label; the active one is accent, bold and `aria-current`.
- **Header**: logo, desktop links, and a sun/moon quick toggle.

## Themes

- Default is **Auto** (follows `prefers-color-scheme`).
- Settings has Auto / Light / Dark. The choice is saved in `localStorage` (`datiz-theme`) and, when signed in, in `profiles.theme_pref`.
- The sun/moon button flips between Light and Dark.
- **No flash**: an inline script in `<head>` sets `<html data-theme>` from localStorage before paint. With no attribute, CSS follows the device, so Auto works even without JavaScript.
- On signed-in pages, `ThemeSync` applies the profile value if this device differs, for example on a new device.

## Rules

1. Every color and font comes from tokens. No hex, rgb or named colors in components.
2. Contrast: normal text at least 4.5:1, large text (24px, or 18.66px bold) and icons at least 3:1, in both themes.
3. Never use color alone to show state. Pair it with a label, icon or shape (✓, ring, "Your pick", bold active nav).
4. Motion is small:
   - `.anim-fade-in` (240ms) for results and hints.
   - `.anim-pulse` (600ms, once) when the streak goes up.
   - `prefers-reduced-motion` turns animations and transitions off.
5. Copy is warm, short and plain. "Good morning", "Day 12. Steady wins.", "Need a nudge?", "Nice work. Clean answer."
   No em dashes. No shaming for missed days.

## Contrast status (checked by tests/theme.test.ts)

Every pair in `lib/design/contrast.ts` passes in Dusk. Three Sunrise pairs fall short and wait for review:

| Pair | Ratio | Need | Proposed fix |
|---|---|---|---|
| `on-accent` on `accent` (button label, 15px) | 4.43 | 4.5 | Sunrise `--accent` `#D6452B` to `#D4442B`. Looks the same; gives 4.51. |
| `accent` on `card` (active nav label, 12px) | 4.43 | 4.5 | Fixed by the same change. |
| `streak` on `bg` (done-day dot edge) | 2.01 | 3 | Keep the amber, and add a 1.5px ring in `--streak-pill-text` around done dots (6.96:1). The check mark inside already passes (6.34:1), so the state is readable today. The alternative, darkening `--streak` to `#BC8431`, turns the dots brown. |

Borders (`--border` on `--card`, 1.29:1) and empty dots are decorative and carry no meaning on their own, so they sit outside the 3:1 rule.
