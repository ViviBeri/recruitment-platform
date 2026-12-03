# Recruitment Platform

A zero-budget, mobile-first recruitment platform planned for Puducherry. This branch starts M3 after the M2 database and authorization contract passed local CI.

## Verified baseline

- [M2 local Supabase validation — run #20](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030054932) passed.
- Both frozen migrations apply to a fresh disposable Supabase stack.
- Private resume bucket, smoke checks, and required authorization/Storage assertions passed.
- M2 migration source remains on `m2/frozen-v3.3-migrations`; this branch is based on the completed `m2/local-ci-validation` branch.
- No hosted Supabase project, production credentials or paid services are used.

## M3 status

**Overall estimated project completion: 24%.**

| Workstream | Status | Estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| M2 schema and authorization contract | Passed local CI | 100% |
| React/TypeScript application shell | Implemented; frontend CI run #9 passed | 75% |
| Responsive public job discovery preview | Implemented; 8 total unit tests pass in CI | 75% |
| Typed M2 database schema and guarded Supabase client | Implemented; CI run #9 passed | 100% |
| Supabase Auth and live data integration | Not started; no hosted project configured | 0% |
| Candidate account and application flows | Not started | 0% |
| Employer onboarding and job management | Not started | 0% |
| Admin moderation dashboard | Not started | 0% |
| End-to-end/mobile/accessibility testing | Not started | 0% |
| Production hosting and launch readiness | Not started | 0% |

## Frontend foundation

- React 19, TypeScript, Vite and Vitest.
- Strict TypeScript checks, unit tests for job filtering and Supabase configuration, and production build.
- Typed database definitions for the six M2 tables and audited RPCs.
- A guarded Supabase browser-client factory that accepts only a public URL/key pair and stays disabled when configuration is absent.
- Responsive landing page with accessible navigation, search controls, preview listings and empty state.
- Preview listings are fictional demonstration data. They are not live vacancies and cannot be applied to.
- No authenticated session, database reads/writes, resume uploads or employer actions are claimed as implemented. No hosted Supabase project or keys have been created.
- No remote font dependency; system fonts keep the initial shell self-contained.

## CI

The `Frontend CI` workflow passed in [run #9](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030896110): TypeScript checks passed, 8 unit tests passed across 2 files, and the Vite production build completed.

## Next milestones

1. Review the responsive preview on mobile and desktop; then begin candidate authentication and profile screens without connecting production credentials.
2. After a hosted Supabase project is explicitly approved, configure only the public URL and anon key through Vite environment variables.
3. Implement candidate sign-up/sign-in, profile read/update and private resume upload with explicit size/type validation.
4. Implement employer onboarding and job submission using the existing RLS policies.
5. Implement admin-only employer/job moderation through the existing audited RPCs.
6. Add end-to-end tests for candidate, employer, admin and anonymous roles.
7. Complete privacy, deletion, retention, backup/export, accessibility and mobile checks before launch.

## Security rules

- Never put a Supabase service-role key in frontend code or Vite environment variables.
- Keep resumes in the private bucket and use short-lived signed access only where the product flow requires it.
- Do not bypass or weaken the M2 RLS policies in frontend code.
- Keep the frozen migration branch unchanged.
- No production credentials, hosted project or paid infrastructure without explicit approval.

## Branches

- `main` — project overview.
- `archive/macsur-pharmaa-2026-12-03` — preserved previous repository state.
- `m2/frozen-v3.3-migrations` — frozen database baseline.
- `m2/local-ci-validation` — M2 validation and test harness.
- `m3/frontend-foundation` — active frontend implementation.
