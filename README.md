# Recruitment Platform

**Last automated maintenance:** <!-- DAILY_MAINTENANCE_TIMESTAMP -->2026-12-23 23:43:47 UTC<!-- /DAILY_MAINTENANCE_TIMESTAMP -->

A zero-budget, mobile-first recruitment platform planned for the Puducherry launch market. The product will connect candidates with verified employers and provide administrator-controlled employer verification, job approval, moderation and auditability.

> **Development status: M2 passed; M3 frontend foundation and M4 authentication/protected-profile implementation are complete in separate development branches, with local CI and browser-mock tests passing.** Hosted Supabase Auth and production deployment remain unverified. This is not yet a production recruitment portal.

## Product scope

- **Candidates:** registration, profiles, education, skills, experience, private resume upload, job search, saved jobs, applications, application tracking and account/data deletion.
- **Employers:** registration, company profiles, job submission and management, applicant review and permitted application workflow updates.
- **Administrator:** employer verification, job moderation, candidate/employer management, expiry handling, suspensions and audit review.
- **Launch:** Puducherry first; candidate registration and applications free; basic employer listings free initially; paid featured listings deferred beyond MVP.

## Technology direction

| Area | Planned implementation |
|---|---|
| Frontend | React, TypeScript, Vite and Tailwind CSS |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Resume storage | Private Supabase Storage bucket |
| CI | GitHub Actions on GitHub Free |
| Web delivery | Approved free static hosting |
| Mobile | Responsive PWA first; Android packaging later if justified |

The default branch currently retains legacy static website files from the repository's previous identity. Those files are not the recruitment platform UI and must not be treated as delivered product functionality.

## Current implementation status

**Overall estimated completion: 38%.** This is a conservative, milestone-weighted estimate against the intended MVP, not a count of files or lines of code.

| Workstream | Status | Estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| Architecture and database/security design | Baseline defined | 70% |
| M2 schema migrations and smoke checks | Passed on disposable local Supabase | 90% |
| M2 authorization and Storage contract | Passed in local CI run #20 | 100% |
| React/TypeScript frontend and typed schema | M3 foundation and candidate previews implemented | 80% |
| Employer frontend and flows | Not implemented | 0% |
| Admin dashboard and moderation flows | Not implemented | 0% |
| Candidate Auth, session and protected profile integration | M4 implemented; browser mocks and local RLS checks passed; hosted project not configured | 80% |
| Browser authentication tests | 4 Playwright Chromium tests passed using mocked Supabase endpoints | 50% |
| Production hosting and launch readiness | Not implemented | 0% |

## M2 validation evidence

The M2 baseline is being validated on the isolated branch using a disposable Supabase stack. The workflow applies the migrations, creates the private resumes bucket, verifies schema/RLS/storage smoke checks, creates local authentication fixtures and runs the SQL authorization suite.

- [Successful migration and smoke run #10](https://github.com/ViviBeri/recruitment-platform/actions/runs/47027194584): both migrations applied; six expected public tables, RLS, expiry constraint, admin RPC, private bucket and three Storage policies passed.
- **M2 sign-off: passed in local CI.** [Run #20](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030054932) completed successfully. Both migrations applied; the private resume bucket and smoke checks passed; all four isolated GoTrue fixtures were created; every required authorization/Storage assertion passed, including T7 positive and negative, T30b-ii admin approval and anonymous expired-job invisibility, T33 SQLSTATE 22004, and T34/T35 denial checks. T12 is covered by the migration/smoke validation. The run retained the M2 authorization log artifact. No hosted Supabase project or production credentials were used.

The earlier [run #17](https://github.com/ViviBeri/recruitment-platform/actions/runs/47028863816) failed at the test-fixture setup for T30b-ii because it attempted to modify immutable created_at. The fixture was corrected to insert past timestamps at creation; the production trigger was not weakened.

**M3 is now unlocked for isolated frontend development.** The frozen migration branch remains unchanged.
- [Successful migration and smoke run #10](https://github.com/ViviBeri/recruitment-platform/actions/runs/47027194584) remains the original baseline smoke evidence.

A green local CI run is a sign-off for the tested migration and authorization contract. It is not a production deployment or a hosted Supabase certification.

## M3 and M4 frontend evidence

- [M3 Frontend CI run #24](https://github.com/ViviBeri/recruitment-platform/actions/runs/47068035295) passed the original 16 unit tests and production build.
- The [M4 branch](https://github.com/ViviBeri/recruitment-platform/tree/m4/real-auth) adds Supabase sign-up/sign-in/sign-out, session restoration, protected candidate profile routing, same-origin return-path validation, profile read/update via the authenticated client and sign-out cache cleanup.
- [M4 Frontend CI run #58](https://github.com/ViviBeri/recruitment-platform/actions/runs/47075669807) passed TypeScript, 31 unit tests, 4 Playwright browser tests and production build.
- [M4 local Supabase run #22](https://github.com/ViviBeri/recruitment-platform/actions/runs/47069258994) passed the unchanged M2 suite plus cross-candidate profile read/update isolation checks.
- Playwright tests use mocked Supabase endpoints. They verify browser behavior, not hosted Supabase configuration, live email confirmation or production RLS.

## Branch strategy

- `main` — repository landing page and project overview; legacy website files remain until separately reviewed.
- `archive/macsur-pharmaa-2026-12-03` — preserved snapshot of the previous repository state.
- `m2/frozen-v3.3-migrations` — frozen migration baseline; do not modify during harness debugging.
- `m2/local-ci-validation` — completed M2 CI and test-harness baseline.
- `m3/frontend-foundation` — frontend foundation and CI baseline.
- `m4/real-auth` — active real-auth, protected profile, browser tests and local RLS regression work.

## Immediate next steps

1. Configure a hosted Supabase project only after explicit project-creation approval; set Email Auth minimum password length to 12 and verify email confirmation/redirect settings.
2. Run live sign-up, sign-in, session expiry/refresh, sign-out and candidate A/B RLS checks against that hosted project.
3. Extend profile persistence and add private resume upload against the existing RLS and Storage policies.
4. Implement candidate applications, employer onboarding/job management and admin moderation.
5. Add mobile, accessibility, privacy, retention and backup/export validation.
6. Confirm brand/domain and approved free hosting before a Puducherry pilot.

## Development and security rules

- Keep the frozen migration branch unchanged.
- Do not start M3 until M2 has a fully green, reviewed test report.
- Distinguish CI setup and test-fixture failures from actual authorization-policy failures.
- Never expose service-role credentials, JWT signing secrets or real candidate data in commits, logs or screenshots.
- Keep resumes private; never use a public bucket for candidate documents.
- Prefer GitHub Actions and the repository's built-in token for repository automation.
- No hosted Supabase project, production credentials or paid services are part of the current validation work. Browser tests use only fake test endpoints and fixture tokens.

## Project links

- [Active M2 validation branch](https://github.com/ViviBeri/recruitment-platform/tree/m2/local-ci-validation)
- [M2 SQL test suite](https://github.com/ViviBeri/recruitment-platform/blob/m2/local-ci-validation/supabase/tests/m2_test_suite.sql)
- [M2 validation workflow](https://github.com/ViviBeri/recruitment-platform/blob/m2/local-ci-validation/.github/workflows/m2-local-supabase.yml)
- [GitHub Actions](https://github.com/ViviBeri/recruitment-platform/actions)
