# M2 local CI validation

The workflow starts a disposable Supabase stack on a GitHub-hosted runner.
The Supabase CLI applies the SQL files in `supabase/migrations/` during
startup. The workflow then creates the private `resumes` bucket with the
frozen 5 MB and MIME restrictions and runs `ci-smoke.sql`.

This validates migration application and schema/storage configuration in
the local Supabase stack. It is not a substitute for the complete 35-case
authorization and workflow test suite, nor does it certify a hosted project.
