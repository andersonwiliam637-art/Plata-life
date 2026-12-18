# Strict audit — current Neon migration

## Implemented in source code (not yet certified)
- Next.js App Router, TypeScript and responsive landing/dashboard UI.
- Neon PostgreSQL data access through server-side `DATABASE_URL`.
- Application API routes for accounts, transactions, budgets, goals, routines and workouts.
- Server-side ownership mapping from authenticated identity to internal `app_users` records.
- Cloudflare Turnstile server verification for email/password registration and sign-in.
- Neon Managed Auth integration is being wired into this Preview branch: server SDK, API proxy, session middleware, email/password actions, email OTP verification, Google sign-in and OTP password recovery.
- PWA manifest and vector icon on the same Preview branch.

## Critical limitations
- The Neon Auth code and environment configuration have not yet completed a Vercel Preview build or end-to-end browser test.
- The preview Neon Auth branch is isolated from the Neon production branch.
- The 11 business tables currently have RLS disabled. Each API's owner filter must pass multi-user tests.
- The Neon production branch has not been switched to Managed Auth.
- Shared Google OAuth credentials are for development only; production requires an owned OAuth client.
- Shared SMTP OTP delivery is suitable for testing; production needs the configured custom SMTP provider.
- No full backup-and-restore test, account export/deletion workflow, rate limits or audit log has been certified.
- No AI provider or receipt OCR is connected.

## Required verification before production
- [ ] Vercel Preview build passes with the new Neon Auth SDK.
- [ ] Create a test user and receive a verification OTP.
- [ ] Verify OTP, then sign out and sign in with email/password.
- [ ] Verify Google OAuth on Preview.
- [ ] Verify session survives page reload and protected page redirects while signed out.
- [ ] Verify forgotten-password OTP and password replacement.
- [ ] Verify Turnstile accepts the Preview host and rejects invalid tokens.
- [ ] Verify every API rejects unauthenticated requests.
- [ ] Verify user A cannot read, edit, archive or delete user B's data.
- [ ] Verify persistence by creating, reloading, editing and deleting test data.
- [ ] Run lint, dependency audit and a full Next.js production build.
- [ ] Complete backup/restore, privacy, terms, data retention and incident-response review.

## Audit conclusion
Neon Managed Auth is provisioned on an isolated Preview branch and the source migration is in progress. This does not mean the app is already fully migrated or production-ready. Keep Production on its current deployment until Preview tests pass and a deliberate production cutover is planned.