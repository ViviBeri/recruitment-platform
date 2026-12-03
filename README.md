# Recruitment Platform

A zero-budget, mobile-first recruitment platform planned for Puducherry. This branch continues M3 after the M2 database and authorization contract passed local CI.

## Verified baseline

- [M2 local Supabase validation — run #20](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030054932) passed.
- Both frozen migrations apply to a fresh disposable Supabase stack.
- Private resume bucket, smoke checks, and required authorization/Storage assertions passed.
- M2 migration source remains on `m2/frozen-v3.3-migrations`; this branch builds on the completed `m2/local-ci-validation` branch.
- No hosted Supabase project, production credentials or paid services are used.

## M3 status

**Overall estimated project completion: 29%.**

| Workstream | Status | Estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| M2 schema and authorization contract | Passed local CI | 100% |
| React/TypeScript application shell | Implemented; frontend CI green | 75% |
| Responsive public job discovery preview | Implemented with tested filters | 75% |
| Typed M2 database schema and guarded Supabase client | Implemented as an unconnected scaffold | 100% |
| Candidate profile form and client-side validation | Implemented as a non-persistent preview | 60% |
| Candidate sign-in/registration experience | Implemented as a validation-only, non-networked preview | 45% |
| Supabase Auth and live data integration | Not started; no hosted project configured | 0% |
| Candidate account, resume and application workflows | Not started | 0% |
| Employer onboarding and job management | Not started | 0% |
| Admin moderation dashboard | Not started | 0% |
| End-to-end/mobile/accessibility testing | Not started | 0% |
| Production hosting and launch readiness | Not started | 0% |

## Implemented frontend

- React 19, TypeScript, Vite and Vitest with strict type checks.
- Responsive Puducherry job discovery preview with search, category/location filters and empty state.
- Typed database definitions for the six M2 tables and audited RPCs.
- Guarded Supabase browser-client factory that accepts only a public URL/key pair and stays disabled when configuration is absent.
- Candidate profile preview with required-field validation, email validation, optional Indian mobile validation, and headline/summary length limits.
- Candidate sign-in and registration preview with email validation, required-password checks, 12-character registration password minimum, and confirmation matching.
- Accessible field labels, inline errors, invalid-state attributes and success feedback.
- Candidate profile and account-form values exist only in temporary React state. They are not persisted or transmitted. No authentication request or account creation occurs; switching auth modes or refreshing clears the fields.
- Never enter real passwords or sensitive personal data in these preview forms.
- Sample listings are fictional demonstration data, not live vacancies. No applications can be submitted.
- No remote font dependency; system fonts keep the initial shell self-contained.

## CI

The `Frontend CI` workflow runs TypeScript checks, unit tests and a production build. [Frontend CI run #17](https://github.com/ViviBeri/recruitment-platform/actions/runs/47033024375) passed: TypeScript checks, all 12 tests across 3 files, and the Vite production build. The candidate profile validation tests account for 4 of those 12 tests. The next CI run will include 4 additional authentication-form validation tests.

## Next milestones

1. Verify the candidate authentication preview with type checking, unit tests and production build.
2. Add real candidate authentication and protected profile routes only after a hosted Supabase project is explicitly approved.
3. Configure only the public URL and anon key through Vite environment variables; never expose a service-role key.
4. Implement secure profile read/update and private resume upload with server-enforced authorization and explicit size/type validation.
5. Implement candidate applications, employer onboarding/job submission, and admin-only moderation using the existing RLS policies and audited RPCs.
6. Add end-to-end tests for candidate, employer, admin and anonymous roles.
7. Complete privacy, deletion, retention, backup/export, accessibility and mobile checks before launch.

## Security rules

- Never put a Supabase service-role key in frontend code or Vite environment variables.
- Keep resumes in the private bucket and use short-lived signed access only where the product flow requires it.
- Do not bypass or weaken the M2 RLS policies in frontend code.
- Keep the frozen migration branch unchanged.
- No production credentials, hosted project or paid infrastructure without explicit approval.
- Treat profile preview input as untrusted and non-persistent; do not enter sensitive personal data in this demo.

## Branches

- `main` — project overview.
- `archive/macsur-pharmaa-2026-12-03` — preserved previous repository state.
- `m2/frozen-v3.3-migrations` — frozen database baseline.
- `m2/local-ci-validation` — M2 validation and test harness.
- `m3/frontend-foundation` — active frontend implementation.
