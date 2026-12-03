# M4 Auth configuration

## Password minimum

The application requires 12 characters during registration. The disposable local Supabase stack uses the same server-side minimum through `auth.minimum_password_length = 12` in `supabase/config.toml`.

For a hosted Supabase project, configure the same value in **Authentication → Sign In / Providers → Email → Minimum password length** before enabling registration. Verify the saved value in the dashboard; a repository setting does not configure an already-hosted project.

Supabase documents this setting as a server-side password-strength control: https://supabase.com/docs/guides/auth/password-security

## Public browser configuration

Set only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment. Never define a service-role key with a `VITE_` prefix or expose it to the browser.

## Profile authorization

The browser queries `public.profiles` using the authenticated Supabase client. The M2 policies restrict reads and updates to `id = auth.uid()`. The application does not add client-side authorization as a substitute for RLS.

The M2 schema stores only `full_name` and `phone` in `profiles`; other profile-preview fields are not persisted by this milestone.
