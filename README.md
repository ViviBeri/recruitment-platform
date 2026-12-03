# Recruitment Platform

A zero-budget, mobile-first recruitment platform planned for the Puducherry launch market. The product is intended to connect candidates with verified employers while giving the platform administrator control over employer verification, job approval, moderation and auditability.

> **Development status: M2 database validation in progress.**
> This repository is not yet a production recruitment portal. The current work is concentrated on the Supabase database/security baseline. Candidate, employer and admin user interfaces have not been delivered.

## Project goals

### Candidate experience
- Register and manage a candidate profile.
- Maintain education, skills and experience.
- Upload a private resume (PDF, DOC or DOCX; maximum 5 MB).
- Search and filter approved, non-expired jobs.
- Save jobs, apply and track application status.
- Request account and personal-data deletion.

### Employer experience
- Register and maintain a company profile.
- Submit jobs and manage submitted listings.
- View applications and update permitted hiring workflow data.
- Require administrator verification before public job visibility.

### Administrator experience
- Verify or reject employers.
- Approve or reject job listings.
- Manage candidates, employers and job records.
- Review application transitions and audit events.
- Suspend accounts and manage expiry/moderation operations.

### Launch and business constraints
- Initial market: Puducherry.
- Candidate registration and applications are planned to be free.
- Basic employer listings are planned to be free at launch.
- Featured/paid listings are a later phase, not part of the MVP.
- One platform administrator is planned initially.
- No paid hosting, domain, API or SaaS dependency is approved for the MVP.
- Android-friendly responsive web/PWA comes before a dedicated native application.

## Technology direction

| Area | Planned implementation |
|---|---|
| Frontend | React, TypeScript, Vite and Tailwind CSS |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Resume storage | Private Supabase Storage bucket |
| CI | GitHub Actions on GitHub Free |
| Initial web delivery | GitHub Pages or another approved free static host |
| Mobile delivery | Responsive PWA first; Android packaging later if justified |

The current repository contains legacy static website material from the repository's previous identity. That material is not the recruitment product UI and must not be presented as a completed portal.

## Current implementation status

**Overall estimated completion: 18%**

This is a milestone-weighted estimate against the intended MVP scope, not a count of files or lines of code. The estimate is deliberately conservative because the end-user product, workflows and production deployment are not built.

| Workstream | Status | Completion estimate |
|---|---|---:|
| Product scope and MVP requirements | Defined | 100% |
| Architecture and database/security design | Baseline defined | 70% |
| M2 schema migrations | Applied successfully in disposable local Supabase | 90% |
| M2 authorization and Storage contract | Harness committed; execution still blocked by fixture environment handoff | 35% |
| Candidate frontend and flows | Not implemented | 0% |
| Employer frontend and flows | Not implemented | 0% |
| Admin dashboard and moderation flows | Not implemented | 0% |
| Frontend-to-Supabase integration | Not implemented | 0% |
| End-to-end, accessibility and mobile testing | Not implemented | 0% |
| Production hosting, domain and launch readiness | Not implemented | 0% |

### M2 database validation

The frozen baseline currently consists of:

- `supabase/migrations/001_init.sql` — core profiles, employers, jobs, applications, resumes, audit and role/security functions/policies.
- `supabase/migrations/002_storage.sql` — private resume object policies.
- `supabase/tests/ci-create-resumes-bucket.sql` — creates the private 5 MB resumes bucket with the allowed document MIME types.
- `supabase/tests/ci-smoke.sql` — verifies the baseline schema, RLS, expiry constraint, admin RPC, bucket and storage policies.
- `supabase/tests/m2_test_suite.sql` — transaction-isolated authorization and Storage contract assertions.
- `.github/workflows/m2-local-supabase.yml` — disposable Supabase stack and CI validation.

**Verified:** GitHub Actions run [#10](https://github.com/ViviBeri/recruitment-platform/actions/runs/47027194584) successfully applied both migrations and passed the smoke checks: six expected public tables, RLS, expiry constraint, admin RPC, private bucket and three Storage policies.

**Not yet verified:** the complete M2 authorization suite. Run [#17](https://github.com/ViviBeri/recruitment-platform/actions/runs/47028863816) successfully created all four local GoTrue fixtures and passed migrations, bucket creation and smoke checks. The SQL suite then passed T1–T30 and T30b-i before stopping at T30b-ii. Its fixture attempted to update `created_at`, which the `guard_job_update` trigger correctly rejects as an immutable identity field. This is a test-fixture defect, not evidence of an authorization-policy failure. The test fixture correction is now committed in [569ecdd](https://github.com/ViviBeri/recruitment-platform/commit/569ecddfa35c65964f4c231ab9bcceabe991ae37): the expired job is inserted with both timestamps already set, preserving the production trigger. [Run #20](https://github.com/ViviBeri/recruitment-platform/actions/runs/47030054932) is validating the corrected fixture and remaining suite.

Run [#16](https://github.com/ViviBeri/recruitment-platform/actions/runs/47028443366) was an earlier setup failure caused by quoted environment values being copied literally. That handoff was corrected and verified by run #17. Tests after T30b-ii have not yet executed; no full M2 sign-off is claimed.

### M2 exit criteria

M2 remains open until all of the following are true:

1. Fresh local Supabase stack applies both migrations without errors.
2. The private `resumes` bucket and its restrictions are verified.
3. Four fixture users are created through the local GoTrue admin endpoint.
4. All authorization and Storage assertions execute under the intended database roles and transaction-local JWT claims.
5. Every required assertion passes, including the mandatory employer-revocation visibility, expiry chronology/expired-job visibility and null-status SQLSTATE checks.
6. The test log is retained as a GitHub Actions artifact and reviewed.

**M3 is blocked until the complete M2 suite passes.** A green migration smoke test alone is not an M2 sign-off.

## Repository branches

- `main` — retained separately; not the active M2 implementation branch.
- `archive/macsur-pharmaa-2026-12-03` — archive of the prior repository state.
- `m2/frozen-v3.3-migrations` — frozen migration source branch; do not edit as part of local harness debugging.
- `m2/local-ci-validation` — isolated working branch for the disposable Supabase workflow and M2 test harness.

No hosted Supabase project or production credentials are used by the local CI validation. The workflow creates and tears down its disposable stack on the GitHub-hosted runner.

## Pending work

### Immediate — finish M2
1. Review run #20 to confirm the corrected T30b-ii fixture passes and the suite reaches all remaining assertions.
2. Capture exact test ID, role, SQLSTATE and error text for every subsequent failure.
3. Fix harness defects separately from genuine RLS, trigger, RPC or Storage policy defects.
4. Re-run until every mandatory case and the complete suite pass.
5. Review the full test artifact against the frozen acceptance checklist; do not weaken assertions to make CI green.
6. Keep only the required local API URL and service-role key in workflow environment variables, with both masked in Actions logs.

### After M2 — build the MVP
1. Implement candidate registration, profile, resume upload, job search, saved jobs, applications and account deletion.
2. Implement employer onboarding, company profile, job submission, listing management and applicant review.
3. Implement the admin dashboard for employer verification, job moderation, user management, expiry handling and audit review.
4. Integrate all screens with Supabase Auth, PostgreSQL and private Storage.
5. Add role-aware navigation, validation, error handling, loading/empty states and secure session handling.
6. Add automated unit, integration and end-to-end tests for the real user journeys.
7. Complete privacy, terms, data-retention, backup/export and security reviews.
8. Select and verify a launch brand/domain and an approved free hosting path.
9. Run mobile usability/accessibility checks and a controlled Puducherry pilot.
10. Consider paid featured listings and a dedicated Android app only after the MVP is stable.

## Development rules

- Keep the frozen M2 migration branch unchanged while debugging the harness.
- Do not open M3 work until M2 has a fully green, reviewed test report.
- Do not treat a CI setup error as evidence that an RLS policy passed or failed.
- Do not expose service-role credentials, JWT signing secrets or real candidate data in commits, logs or screenshots.
- Keep resume objects private; never publish uploaded resumes through a public bucket.
- Prefer GitHub Actions and `GITHUB_TOKEN` for repository automation.
- Keep changes on the feature/validation branch until reviewed; do not replace production/default-branch content as part of test harness work.

## Useful links

- [Active M2 validation branch](https://github.com/ViviBeri/recruitment-platform/tree/m2/local-ci-validation)
- [GitHub Actions](https://github.com/ViviBeri/recruitment-platform/actions)
- [M2 local Supabase workflow](https://github.com/ViviBeri/recruitment-platform/blob/m2/local-ci-validation/.github/workflows/m2-local-supabase.yml)
- [M2 SQL test suite](https://github.com/ViviBeri/recruitment-platform/blob/m2/local-ci-validation/supabase/tests/m2_test_suite.sql)
- [Frozen migration branch](https://github.com/ViviBeri/recruitment-platform/tree/m2/frozen-v3.3-migrations)
