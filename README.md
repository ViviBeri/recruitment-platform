# Recruitment Platform

A zero-budget, mobile-first recruitment platform planned for the Puducherry launch market. The product will connect candidates with verified employers and provide administrator-controlled employer verification, job approval, moderation and auditability.

> **Development status: M2 passed; M3 frontend foundation, candidate profile preview and candidate access preview implemented.** This is not yet a production recruitment portal. Authentication, employer workflows and administrator interfaces are not implemented.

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

**Overall estimated completion: 30%.** This is a conservative, milestone-weighted estimate against the intended MVP, not a count of files or lines of code.

| Workstream | Status | Estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| Architecture and database/security design | Baseline defined | 70% |
| M2 schema migrations and smoke checks | Passed on disposable local Supabase | 90% |
| M2 authorization and Storage contract | Passed in local CI run #20 | 100% |
| React/TypeScript frontend, typed schema/client scaffold | CI run #24 passed: typecheck, 16 tests and production build | 75% |
| Employer frontend and flows | Not implemented | 0% |
| Admin dashboard and moderation flows | Not implemented | 0% |
| Frontend-to-Supabase integration | Not implemented | 0% |
| End-to-end, accessibility and mobile testing | Not implemented | 0% |
| Production hosting and launch readiness | Not implemented | 0% |

## M2 validation evidence

The M2 baseline is being validated on the isolated branch using a disposable Supabase stack. The workflow applies the migrations, creates the private resumes bucket, verifies schema/RLS/storage smoke checks, creates local authentication fixtures and runs the SQL authorization suite.

- [Successful migration and smoke run #10](https://github.com/ViviBeri/recruitment-platform/actions/runs/47027194584): both migrations applied; six expected public tables, RLS, expiry constraint, admin RPC, private bucket and three Storage policies passed.
- **M2 sign-off: passed in local CI.** [Run #20](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030054932) completed successfully. Both migrations applied; the private resume bucket and smoke checks passed; all four isolated GoTrue fixtures were created; every required authorization/Storage assertion passed, including T7 positive and negative, T30b-ii admin approval and anonymous expired-job invisibility, T33 SQLSTATE 22004, and T34/T35 denial checks. T12 is covered by the migration/smoke validation. The run retained the M2 authorization log artifact. No hosted Supabase project or production credentials were used.

The earlier [run #17](https://github.com/ViviBeri/recruitment-platform/actions/runs/47028863816) failed at the test-fixture setup for T30b-ii because it attempted to modify immutable created_at. The fixture was corrected to insert past timestamps at creation; the production trigger was not weakened.

**M3 is now unlocked for isolated frontend development.** The frozen migration branch remains unchanged.
- [Successful migration and smoke run #10](https://github.com/ViviBeri/recruitment-platform/actions/runs/47027194584) remains the original baseline smoke evidence.

A green local CI run is a sign-off for the tested migration and authorization contract. It is not a production deployment or a hosted Supabase certification.

## M3 frontend evidence

- [Frontend CI run #24](https://github.com/ViviBeri/recruitment-platform/actions/runs/47068035295) passed TypeScript checks, all 16 unit tests across 4 files and the Vite production build.
- The active [M3 branch](https://github.com/ViviBeri/recruitment-platform/tree/m3/frontend-foundation) contains the responsive public preview, typed M2 database definitions, guarded browser Supabase client factory, candidate profile validation form, and sign-in/registration preview.
- Authentication and profile previews perform local validation only. No account is created, no profile is saved, and no password or form data is transmitted. The Supabase client remains unconfigured because no hosted project or credentials have been approved.

## Branch strategy

- `main` — repository landing page and project overview; legacy website files remain until separately reviewed.
- `archive/macsur-pharmaa-2026-12-03` — preserved snapshot of the previous repository state.
- `m2/frozen-v3.3-migrations` — frozen migration baseline; do not modify during harness debugging.
- `m2/local-ci-validation` — completed M2 CI and test-harness baseline.
- `m3/frontend-foundation` — active frontend foundation and CI work.

## Immediate next steps

1. Review the responsive public preview, account-access preview and candidate profile form on mobile and desktop.
2. Connect real candidate authentication and protected profile routes only after an approved hosted Supabase project is available.
3. Add secure profile persistence and private resume upload against the existing RLS and Storage policies.
4. Implement candidate applications, employer onboarding/job management and admin moderation.
5. Add end-to-end, mobile, accessibility, privacy, retention and backup/export validation.
6. Confirm brand/domain and approved free hosting before a Puducherry pilot.

## Development and security rules

- Keep the frozen migration branch unchanged.
- Do not start M3 until M2 has a fully green, reviewed test report.
- Distinguish CI setup and test-fixture failures from actual authorization-policy failures.
- Never expose service-role credentials, JWT signing secrets or real candidate data in commits, logs or screenshots.
- Keep resumes private; never use a public bucket for candidate documents.
- Prefer GitHub Actions and the repository's built-in token for repository automation.
- No hosted Supabase project, production credentials or paid services are part of the current validation work.

## Project links

- [Active M2 validation branch](https://github.com/ViviBeri/recruitment-platform/tree/m2/local-ci-validation)
- [M2 SQL test suite](https://github.com/ViviBeri/recruitment-platform/blob/m2/local-ci-validation/supabase/tests/m2_test_suite.sql)
- [M2 validation workflow](https://github.com/ViviBeri/recruitment-platform/blob/m2/local-ci-validation/.github/workflows/m2-local-supabase.yml)
- [GitHub Actions](https://github.com/ViviBeri/recruitment-platform/actions)
