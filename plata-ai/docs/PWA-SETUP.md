# Plata-Life PWA

Plata-Life includes an App Router web manifest and a scalable SVG install icon at
`/icons/plata-life-icon.svg`. The visual palette uses deep green-black (`#06110e`)
with mint green (`#5df2a5`) and a coral wellness accent.

## Installation behavior

- The manifest sets the app name, standalone display mode, start URL, theme color,
  and SVG icon.
- The app must be served over HTTPS for installation from a browser.
- No offline cache or service worker is enabled. Finance data and authenticated API
  responses are not cached locally.

## Remaining validation

Before calling the PWA release complete:
- Run Lighthouse and Chrome DevTools > Application > Manifest.
- Test installation on Android Chrome and desktop Chrome.
- Add 192x192 and 512x512 PNG exports plus an Apple touch icon for broader
  compatibility, then verify the installed app UI.
- Confirm the installed app opens the same canonical production domain and that
  sign-in, sign-out and protected-route behavior work after installation.

## Production prerequisites

The candidate release uses Neon Managed Auth and a private Neon `DATABASE_URL`.
Neon Auth has been provisioned on the Production branch, but the current Vercel
Production deployment still runs the previous Supabase Auth code. Do not redeploy
that old commit with the current environment variables. The application code,
Production Neon schema and Vercel variables must be switched together after Preview
acceptance and a rollback point are prepared.

Production also needs an owned SMTP sender, and Google sign-in must remain disabled
until the application's own OAuth credentials and trusted origins are configured.
Never expose `DATABASE_URL` with a `NEXT_PUBLIC_` prefix.
