# Strict audit — Neon Auth release gate

## Verified implementation state — 27 December 2026
- The GitHub feature branch `feat/plata-life-pwa-branding` contains the Neon Auth application code, Cloudflare Turnstile, PWA shell, finance modules, recurring reminders, reports, recipes and guided routines.
- Verified release candidate commit: 9421f80508114e09575f689f3da4e1014ba9546c. Vercel Preview is READY. GitHub Actions passed dependency installation, npm audit (0 vulnerabilities), ESLint, Next.js production build and the protected-API unauthenticated smoke test.
- The Neon project has a `production` branch and an isolated `plata-life-auth-preview` branch. Neon Managed Auth (Better Auth) is provisioned on both.
- The Vercel Production deployment still serves `main`, whose login actions and middleware use Supabase Auth. The new Neon Auth code is not yet promoted to Vercel Production.
- Production contains `app_subscriptions`, `billing_webhook_events`, and `app_users.email_verified`. Production does not contain `recurring_payments`.
- Preview contains `recurring_payments`; the currency column was verified as `character(3)` in Preview.
- Production and Preview each had zero enabled RLS flags on the inspected public business tables.

## Critical limitations
- A READY build is not an authenticated end-to-end certification.
- Production authentication infrastructure and deployed application code are currently out of sync. Do not redeploy the old `main` commit with the current Production environment variables.
- All public business tables inspected have RLS disabled. Authorization currently relies on server-side Neon Auth session checks and owner-scoped SQL. This remains a release blocker until cross-user tests pass and an explicit database isolation strategy is approved.
- Production SMTP is still the shared Neon sender. Configure an owned SMTP provider before public launch.
- Google OAuth is disabled for Production until the application's own OAuth client credentials and callback origins are configured.
- Account export/deletion, rate limiting, audit trail, backup/restore certification and incident response are not complete.
- No AI provider or receipt OCR is connected. Guided video examples use external YouTube embeds; Pexels API credentials are not required for the current implementation.

## Required verification before production
- [x] CI passes dependency audit (0 vulnerabilities), lint, Next.js build and unauthenticated API smoke checks.
- [ ] Preview sign-up, OTP delivery, OTP confirmation, sign-out and email/password login work in a real browser.
- [ ] Session survives reload and protected routes redirect while signed out.
- [ ] Password recovery and replacement work.
- [ ] Turnstile accepts the Preview hostname and rejects invalid or missing tokens.
- [ ] Every API rejects unauthenticated requests.
- [ ] Two separate users cannot read, change or delete one another's finance, profile or fitness records.
- [ ] Transfers remain balanced under concurrent requests and cannot use an archived, foreign or credit source account.
- [ ] Recurring reminders create exactly one transaction per due date, then advance the date exactly once.
- [ ] Recurrente webhook signatures, retries, duplicate events, subscription activation and cancellation are verified against provider test events.
- [ ] Production migration for `recurring_payments` is reviewed, backed up and applied during a controlled window.
- [ ] Production database and Vercel deployment are aligned on the same Neon Auth release.
- [ ] Owned SMTP, Google OAuth credentials (if offered), domain origins and rollback are configured.
- [ ] Backup/restore, privacy, terms, export and account deletion are reviewed.

## Audit conclusion
The feature branch is the candidate release, not yet the live application. Keep the Vercel Production alias on its existing deployment until the updated Preview passes the functional and security checklist and the Neon Production schema is reconciled.