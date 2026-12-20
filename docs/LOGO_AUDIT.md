# Logo audit (2026-12-20)

What was there before this change, and what replaces it.

| Where | Before | After |
| --- | --- | --- |
| Public header (`components/marketing/SiteChrome.tsx`, `SiteHeader`) | Word "Datiz" in Fraunces, accent colour | `Logo` at 28px: icon plus the word in the theme text colour, links home |
| Signed-in header (`components/nav/TopNav.tsx`) | Word "Datiz", accent colour | `Logo` at 28px, links home |
| Visitor menu drawer (`TopNav.tsx`) | Word "Datiz", accent colour | `Logo` at 24px |
| Footer (`SiteChrome.tsx`, `SiteFooter`) | Word "Datiz" as plain text | `Logo` at 24px, links home |
| Favicon (`app/favicon.ico`) | Default Next.js starter icon (white triangle on black) | Datiz tile at 16 and 32px |
| Site icon (`app/icon.svg`) | None | Datiz tile SVG |
| Apple icon (`app/apple-icon.png`) | None | Full bleed icon, 180px |
| Default share image (`app/opengraph-image.tsx`, `app/twitter-image.tsx` via `lib/og/render.tsx`) | Name as text | Tile icon next to the name, drawn as inline SVG |
| Puzzle share image (`app/puzzle/[n]/opengraph-image.tsx`) | Name as text, number only | Tile icon next to the name. Still only the number, never the answer |
| Waitlist email (`lib/email/confirmation.ts`) | Plain text | Plain text plus an HTML version with the icon from `/brand/datiz-icon-512.png` |
| Brand files (`public/brand`) | None | `datiz-icon.svg`, `datiz-icon-512.png`, `datiz-linkedin-1024.png` |

Not changed:
- Login and signup pages still show the word "Datiz" without the icon. They are auth pages, which are out of scope.
- Theme tokens, hosting config, Supabase, the AI endpoint and the puzzle logic.

How the files are made: `lib/brand.ts` holds the icon SVG and its fixed colours. `npm run brand:icons` renders
the PNG and ICO files with sharp (a dev dependency) and they are committed. Nothing is rendered from the icon
at runtime on Workers. The share images draw the icon as inline SVG inside the existing `next/og` route.
`tests/brand.test.ts` fails if the committed files drift from the source.
