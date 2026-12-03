# Recruitment Platform

A zero-budget, mobile-first recruitment platform planned for the Puducherry launch market. The product will connect candidates with verified employers and provide administrator-controlled employer verification, job approval, moderation and auditability.

> **Development status: M2 database/security validation in progress.** This is not yet a production recruitment portal. Candidate, employer and administrator interfaces are not implemented.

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

**Overall estimated completion: 18%.** This is a conservative, milestone-weighted estimate against the intended MVP, not a count of files or lines of code.

| Workstream | Status | Estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| Architecture and database/security design | Baseline defined | 70% |
| M2 schema migrations and smoke checks | Passed on disposable local Supabase | 90% |
| M2 authorization and Storage contract | Corrected fixture committed; full CI rerun in progress | 40% |
| Candidate frontend and flows | Not implemented | 0% |
| Employer frontend and flows | Not implemented | 0% |
| Admin dashboard and moderation flows | Not implemented | 0% |
| Frontend-to-Supabase integration | Not implemented | 0% |
| End-to-end, accessibility and mobile testing | Not implemented | 0% |
| Production hosting and launch readiness | Not implemented | 0% |

## M2 validation evidence

The M2 baseline is being validated on the isolated branch using a disposable Supabase stack. The workflow applies the migrations, creates the private resumes bucket, verifies schema/RLS/storage smoke checks, creates local authentication fixtures and runs the SQL authorization suite.

- [Successful migration and smoke run #10](https://github.com/ViviBeri/recruitment-platform/actions/runs/47027194584): both migrations applied; six expected public tables, RLS, expiry constraint, admin RPC, private bucket and three Storage policies passed.
- [Authorization run #17](https://github.com/ViviBeri/recruitment-platform/actions/runs/47028863816): migrations, smoke checks and four GoTrue fixtures passed. SQL assertions T1–T30 and T30b-i passed. T30b-ii stopped because its test fixture attempted to update immutable `created_at`; the production trigger correctly rejected that update. The fixture has now been corrected to insert the past timestamps initially. [Run #20](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030054932) is validating that correction and the remaining suite; no new test result is claimed until it completes.

A successful smoke check is not a complete M2 security sign-off. **M3 remains blocked until the complete required authorization and Storage suite passes and its log is reviewed.**

## Branch strategy

- `main` — repository landing page and project overview; legacy website files remain until separately reviewed.
- `archive/macsur-pharmaa-2026-12-03` — preserved snapshot of the previous repository state.
- `m2/frozen-v3.3-migrations` — frozen migration baseline; do not modify during harness debugging.
- `m2/local-ci-validation` — active M2 CI and test-harness work.

## Immediate next steps

1. Correct T30b-ii by inserting the expired job with explicit, chronologically valid past timestamps; preserve the production trigger.
2. Run the complete M2 suite, resolve failures without weakening assertions and retain the test artifact.
3. Confirm every mandatory test passes and review the full test report.
4. Only after M2 sign-off, start M3 frontend foundations and implement candidate, employer and admin journeys.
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
