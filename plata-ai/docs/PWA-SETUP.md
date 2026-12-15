# Plata-Life PWA

Plata-Life now includes an App Router web manifest and a scalable SVG install icon at
`/icons/plata-life-icon.svg`. The visual palette follows the production UI: deep
green-black (`#06110e`) with mint green (`#5df2a5`) and a coral wellness accent.

## Installation behavior

- The manifest sets the app name, standalone display mode, start URL, theme color,
  and SVG icon.
- The app must be served over HTTPS for installation from a browser.
- No offline cache or service worker is enabled in this milestone. Finance data and
  authenticated API responses are not cached locally.

## Remaining validation

Before calling the PWA release complete, run Lighthouse / Chrome DevTools
Application > Manifest and test installation on Android Chrome and desktop Chrome.
For widest compatibility, add 192x192 and 512x512 PNG exports plus an Apple touch
icon as supplemental raster assets, then verify them in the installed app UI.

## Production prerequisites

The PWA shell does not replace the runtime prerequisites: the Production environment
still needs valid Supabase Auth URL/key and an active Neon database connection. Never
expose `DATABASE_URL` with a `NEXT_PUBLIC_` prefix.
