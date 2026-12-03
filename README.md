# Recruitment Platform

A zero-budget, mobile-first recruitment platform planned for Puducherry. M4 adds real Supabase authentication and a protected candidate profile flow on top of the M2 database/RLS baseline.

## M4 implementation status

**Estimated overall project completion: 40%.** This is an engineering progress estimate, not a production-readiness score. The UI foundation is substantially ahead of employer workflows, applications, moderation and launch readiness.

| Workstream | Status | Estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| M2 schema and authorization contract | Local CI passed; frozen | 100% |
| React/TypeScript application shell and public discovery preview | Implemented | 75% |
| Supabase browser client and typed schema | Implemented; public env only | 100% |
| Candidate email/password Auth integration | Implemented; hosted project not configured | 85% |
| Candidate registration email OTP + phone-change OTP | UI and Supabase Auth flow implemented; hosted email/SMS delivery not verified | 65% |
| Session restore, refresh/sign-out state handling | Implemented; unit and browser sign-out tests passed | 85% |
| Protected candidate profile route | Implemented; anonymous redirect browser test passed | 90% |
| Candidate profile read/update | Implemented for M2 fields; mocked browser profile flow and local RLS checks passed | 75% |
| Candidate cross-account RLS regression tests | Passed in disposable local Supabase CI | 100% |
| Hosted Auth configuration and live end-to-end verification | Not verified; no hosted project | 0% |
| Candidate resume upload | TUS upload UI and private-storage integration implemented; hosted storage not verified | 65% |
| Candidate applications | Not started | 0% |
| Employer onboarding and job management | Not started | 0% |
| Admin moderation dashboard | Not started | 0% |
| End-to-end/mobile/accessibility testing | Not started | 0% |
| Production hosting and launch readiness | Not started | 0% |

## M4 changes

**M4 implementation estimate: 90%.** The code and disposable local CI are implemented. Remaining work includes hosted Auth configuration, live OTP delivery verification and end-to-end tests against an approved hosted Supabase project.

- Candidate registration and sign-in now call Supabase Auth; sign-out calls Supabase Auth and clears the in-memory profile cache through the auth-state transition.
- Session restoration uses `getSession()`; `onAuthStateChange` tracks sign-in, token refresh and sign-out events. Supabase client handles token refresh.
- Authentication failures use one generic message rather than exposing account-existence details. Passwords, tokens and email addresses are not logged.
- The candidate profile route is protected. Anonymous access redirects to sign-in, and the intended path is validated as a same-origin path before it is restored. A sign-out control is available from the protected workspace.
- Candidate profile read/update uses the authenticated Supabase client. The database's existing `profiles` RLS policies remain the authorization boundary.
- M4 RLS tests prove candidate A cannot read or update candidate B's profile row in the disposable local Supabase stack.
- Profile persistence is deliberately limited to the existing M2 columns: `full_name` and `phone`. M3 preview-only fields such as skills, education and summary are not stored.
- Candidate registration now collects an E.164 phone number, verifies the email signup OTP, requests a phone-change SMS OTP for the same authenticated account, and persists the phone to the existing profile only after phone verification. The flow does not put an unverified phone number in signup metadata. The hosted email confirmation template must use `{{ .Token }}` and phone/SMS delivery must be configured before live verification can work.
- The sign-in and registration UI uses a responsive glass-panel treatment while retaining the existing forest-green, off-white and sage/lime palette. Motion respects `prefers-reduced-motion`.
- Candidate resume upload uses Supabase Storage's resumable TUS protocol with real byte-based progress, a 5 MB PDF/DOC/DOCX allowlist, user-scoped storage paths, private bucket access and a matching `resumes` metadata row. Failed metadata writes trigger a best-effort object cleanup. Live hosted storage remains unverified until an approved project is configured.
- No M2 migration or RLS policy was changed.

## Hosted OTP configuration

- In Supabase Dashboard, open **Authentication → Sign In / Providers → Email** and enable email confirmations.
- Open **Authentication → Email Templates → Confirm signup** and use `{{ .Token }}` in the template to deliver the six-digit code rather than only a confirmation link.
- Configure an SMS provider under **Authentication → Sign In / Providers → Phone** before attempting phone verification. SMS delivery may incur provider charges; no provider has been enabled or paid for by this project.
- Use an approved hosted project and test account before production rollout. Do not place service-role keys in the browser.

## Password and environment configuration

- Registration requires at least 12 characters in client validation.
- Local Supabase Auth enforces the same server-side minimum through `auth.minimum_password_length = 12` in `supabase/config.toml`.
- Before hosted registration is enabled, set **Authentication → Sign In / Providers → Email → Minimum password length** to **12** in the hosted Supabase dashboard and verify the saved value. This has not been done because no hosted project has been authorized or created.
- Browser configuration accepts only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The service-role key must never be placed in frontend code or a `VITE_` variable.
- See [M4 Auth configuration](supabase/tests/m4-auth-settings.md) and [Supabase password security](https://supabase.com/docs/guides/auth/password-security).

## Tests and CI

- [Frontend CI run #61](https://github.com/ViviBeri/recruitment-platform/actions/runs/47084933286) passed TypeScript checks, unit tests, Playwright browser tests and the Vite production build before the dual-OTP UI changes. A fresh CI run is required for the current branch state.
- [M4 local Supabase validation run #22](https://github.com/ViviBeri/recruitment-platform/actions/runs/47069258994) passed the complete M2 authorization suite plus M4 cross-candidate read/update isolation assertions.
- The frontend suite contains 31 unit tests across 8 files and 4 Playwright Chromium browser tests (last verified before the resume upload addition). Browser tests use mocked Supabase endpoints; they do not prove hosted Auth or production RLS behavior.
- Local database tests do not prove hosted project configuration or live email delivery.

## Security boundaries

- Never commit real credentials, service-role keys, passwords, access tokens or refresh tokens.
- Never log passwords, tokens or email addresses.
- Keep the M2 migration baseline and its policies unchanged unless a separately reviewed change lists the exact policy delta and rationale.
- Keep candidate resumes in the private bucket; do not expose public object URLs.
- Client-side route checks are not authorization. Database RLS remains authoritative.
- No hosted Supabase project, production credentials or paid infrastructure without explicit approval.

## Branches

- `main` — project overview.
- `m2/frozen-v3.3-migrations` — frozen database baseline.
- `m2/local-ci-validation` — M2 local validation and authorization suite.
- `m3/frontend-foundation` — frontend foundation.
- `m4/real-auth` — active M4 authentication and protected profile implementation.
