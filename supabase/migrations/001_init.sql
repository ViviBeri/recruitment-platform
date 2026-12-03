-- ============================================================
-- 001_init.sql — M2 baseline v3.3 (FROZEN)
-- Fresh Supabase project only. Do not run over any earlier migration.
-- ============================================================

-- ---------------- profiles ----------------

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'candidate'
    check (role in ('candidate','employer','admin')),
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "profiles: read own"
  on public.profiles for select using (id = auth.uid());
create policy "profiles: admin reads all"
  on public.profiles for select using (public.is_admin());
create policy "profiles: update own"
  on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Only administrators can change a user role'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_role_guard
  before update on public.profiles
  for each row execute function public.guard_profile_role();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := coalesce(new.raw_user_meta_data->>'role', 'candidate');
  safe_role text;
begin
  safe_role := case when requested in ('candidate','employer')
                    then requested else 'candidate' end;
  insert into public.profiles (id, role, full_name, phone)
  values (new.id, safe_role,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------- employers ----------------

create table public.employers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null check (length(trim(company_name)) > 0),
  address text,
  contact_name text,
  contact_email text,
  gstin text,
  website text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected')),
  rejection_reason text,
  created_at timestamptz not null default now(),
  unique (profile_id)
);

alter table public.employers enable row level security;

create policy "employers: owner reads"
  on public.employers for select using (profile_id = auth.uid());

create policy "employers: owner creates pending"
  on public.employers for insert
  with check (
    profile_id = auth.uid()
    and verification_status = 'pending'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'employer'
    )
  );

create policy "employers: owner updates"
  on public.employers for update
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "employers: admin manages"
  on public.employers for all using (public.is_admin());

create or replace function public.guard_employer_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
     or new.profile_id is distinct from old.profile_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Employer identity cannot be changed'
      using errcode = '42501';
  end if;

  if auth.uid() is not null and not public.is_admin() then
    if new.verification_status is distinct from old.verification_status
       or new.rejection_reason is distinct from old.rejection_reason then
      raise exception 'Verification status is controlled by the administrator'
        using errcode = '42501';
    end if;

    if new.company_name is distinct from old.company_name
       or new.gstin is distinct from old.gstin
       or new.address is distinct from old.address
       or new.website is distinct from old.website then
      new.verification_status := 'pending';
      new.rejection_reason := null;
    end if;
  end if;

  return new;
end;
$$;

create trigger employers_update_guard
  before update on public.employers
  for each row execute function public.guard_employer_update();

-- ---------------- eligibility helpers (anon-safe) ----------------

create or replace function public.is_employer_verified(p_employer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.employers e
    where e.id = p_employer_id
      and e.verification_status = 'verified'
  );
$$;

revoke all on function public.is_employer_verified(uuid) from public;
grant execute on function public.is_employer_verified(uuid) to anon, authenticated;



-- ---------------- jobs ----------------
--
-- Expiry semantics (read carefully):
--   * NOT NULL prevents missing expiry dates.
--   * CHECK(expires_at > created_at) is a CHRONOLOGY safeguard only.
--     It ensures expiry follows the recorded creation timestamp.
--     It does NOT guarantee expiry is in the future — a trusted caller
--     can supply old created_at and old expires_at that still satisfy
--     the check.
--   * The 1–90-day future window from now() is enforced ONLY by the
--     employer INSERT RLS policy. Trusted paths (service_role, SQL
--     editor, admin RPCs) bypass this by design; they are expected to
--     follow the rule out of policy, not out of constraint.
--   * If future-date enforcement ever needs to cover trusted paths,
--     add a BEFORE INSERT trigger comparing expires_at to now() for
--     non-admin callers. Deliberately not done in v3.3 to avoid
--     over-constraining the admin workflow.

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  description text not null check (length(trim(description)) > 0),
  category text not null,
  location text not null,
  employment_type text not null,
  salary_min int,
  salary_max int,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','expired')),
  rejection_reason text,
  expires_at timestamptz not null,
  featured_until timestamptz,
  created_at timestamptz not null default now(),
  constraint jobs_expires_after_created check (expires_at > created_at)
);



alter table public.jobs enable row level security;

create policy "jobs: public reads approved live"
  on public.jobs for select
  using (
    status = 'approved'
    and expires_at > pg_catalog.now()
    and public.is_employer_verified(employer_id)
  );

create policy "jobs: employer reads own"
  on public.jobs for select
  using (employer_id in (
    select id from public.employers where profile_id = auth.uid()
  ));

create policy "jobs: employer creates pending"
  on public.jobs for insert
  with check (
    employer_id in (
      select id from public.employers
      where profile_id = auth.uid() and verification_status = 'verified'
    )
    and status = 'pending'
    and featured_until is null
    and expires_at > now()
    and expires_at <= now() + interval '90 days'
  );

create policy "jobs: employer updates own"
  on public.jobs for update
  using (employer_id in (
    select id from public.employers where profile_id = auth.uid()
  ))
  with check (employer_id in (
    select id from public.employers where profile_id = auth.uid()
  ));

create policy "jobs: admin manages"
  on public.jobs for all using (public.is_admin());

create or replace function public.guard_job_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_content_changed boolean;
begin
  if new.id is distinct from old.id
     or new.employer_id is distinct from old.employer_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Job identity cannot be changed'
      using errcode = '42501';
  end if;

  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  v_content_changed :=
       new.title is distinct from old.title
    or new.description is distinct from old.description
    or new.category is distinct from old.category
    or new.location is distinct from old.location
    or new.employment_type is distinct from old.employment_type
    or new.salary_min is distinct from old.salary_min
    or new.salary_max is distinct from old.salary_max;

  if v_content_changed and old.status in ('approved','rejected') then
    new.status := 'pending';
    new.rejection_reason := null;
    new.featured_until := old.featured_until;
    new.expires_at := old.expires_at;
    return new;
  end if;

  if new.status is distinct from old.status
     or new.rejection_reason is distinct from old.rejection_reason
     or new.featured_until is distinct from old.featured_until
     or new.expires_at is distinct from old.expires_at then
    raise exception 'Status, rejection, featured promotion, and expiry are administrator-controlled'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger jobs_update_guard
  before update on public.jobs
  for each row execute function public.guard_job_update();

create or replace function public.is_job_open_to_apply(p_job_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.jobs j
    join public.employers e on e.id = j.employer_id
    where j.id = p_job_id
      and j.status = 'approved'
      and j.expires_at > pg_catalog.now()
      and e.verification_status = 'verified'
  );
$$;

revoke all on function public.is_job_open_to_apply(uuid) from public;
grant execute on function public.is_job_open_to_apply(uuid) to anon, authenticated;



-- ---------------- applications ----------------

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','shortlisted','interview','selected','rejected')),
  created_at timestamptz not null default now(),
  unique (job_id, candidate_id)
);

alter table public.applications enable row level security;

create policy "applications: candidate reads own"
  on public.applications for select using (candidate_id = auth.uid());

create policy "applications: candidate creates"
  on public.applications for insert
  with check (
    candidate_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'candidate'
    )
    and public.is_job_open_to_apply(job_id)
  );

create policy "applications: employer reads for own jobs"
  on public.applications for select
  using (job_id in (
    select j.id from public.jobs j
    join public.employers e on e.id = j.employer_id
    where e.profile_id = auth.uid()
  ));

create policy "applications: employer updates for own jobs"
  on public.applications for update
  using (job_id in (
    select j.id from public.jobs j
    join public.employers e on e.id = j.employer_id
    where e.profile_id = auth.uid()
  ))
  with check (job_id in (
    select j.id from public.jobs j
    join public.employers e on e.id = j.employer_id
    where e.profile_id = auth.uid()
  ));

create policy "applications: admin reads all"
  on public.applications for select using (public.is_admin());

-- No admin UPDATE policy. Admin transitions go through the RPC.
-- Candidates have no UPDATE policy at all.

create or replace function public.guard_application_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_ok boolean;
begin
  if new.id is distinct from old.id
     or new.candidate_id is distinct from old.candidate_id
     or new.job_id is distinct from old.job_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Application identity cannot be changed'
      using errcode = '42501';
  end if;

  if v_uid is null then return new; end if;
  if new.status is not distinct from old.status then return new; end if;

  v_ok := case
    when old.status = 'submitted'    and new.status in ('under_review','rejected') then true
    when old.status = 'under_review' and new.status in ('shortlisted','rejected')  then true
    when old.status = 'shortlisted'  and new.status in ('interview','rejected')    then true
    when old.status = 'interview'    and new.status in ('selected','rejected')     then true
    else false
  end;

  if not v_ok then
    raise exception 'Invalid application status transition: % → %',
      old.status, new.status using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger applications_update_guard
  before update on public.applications
  for each row execute function public.guard_application_update();

-- ---------------- resumes (metadata; file in private bucket) ----------------

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  original_name text,
  uploaded_at timestamptz not null default now()
);

alter table public.resumes enable row level security;

create policy "resumes: candidate manages own"
  on public.resumes for all
  using (candidate_id = auth.uid()) with check (candidate_id = auth.uid());

create policy "resumes: employer reads applicants"
  on public.resumes for select
  using (exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    join public.employers e on e.id = j.employer_id
    where a.candidate_id = public.resumes.candidate_id
      and e.profile_id = auth.uid()
  ));

create or replace function public.guard_resume_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_prefix text;
begin
  if v_uid is null then return new; end if;

  if not exists (
    select 1 from public.profiles
    where id = v_uid and role = 'candidate'
  ) then
    raise exception 'Only candidate accounts can manage resume metadata'
      using errcode = '42501';
  end if;

  if new.candidate_id is distinct from v_uid then
    raise exception 'Resume candidate_id must match the authenticated user'
      using errcode = '42501';
  end if;

  v_prefix := v_uid::text || '/';
  if new.storage_path is null or new.storage_path not like v_prefix || '%' then
    raise exception 'Resume storage_path must be inside the candidate folder'
      using errcode = '42501';
  end if;

  if pg_catalog.strpos(new.storage_path, '..') > 0 then
    raise exception 'Path traversal not allowed' using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger resumes_write_guard
  before insert or update on public.resumes
  for each row execute function public.guard_resume_write();

-- ---------------- audit logs ----------------

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "audit: admin reads"
  on public.audit_logs for select using (public.is_admin());

-- No client INSERT/UPDATE/DELETE policies. RPC-only.

-- ---------------- admin RPCs ----------------

create or replace function public.approve_employer(
  p_employer_id uuid, p_approve boolean, p_reason text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text := case when p_approve then 'verified' else 'rejected' end;
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  update public.employers
     set verification_status = v_status,
         rejection_reason = case when p_approve then null else p_reason end
   where id = p_employer_id;
  if not found then
    raise exception 'Employer not found' using errcode = 'P0002';
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(),
    case when p_approve then 'employer.approved' else 'employer.rejected' end,
    'employer', p_employer_id, jsonb_build_object('reason', p_reason));

  return v_status;
end;
$$;

revoke all on function public.approve_employer(uuid, boolean, text) from public, anon;
grant execute on function public.approve_employer(uuid, boolean, text) to authenticated;

create or replace function public.approve_job(
  p_job_id uuid, p_approve boolean, p_reason text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text := case when p_approve then 'approved' else 'rejected' end;
  v_employer_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  select employer_id into v_employer_id
    from public.jobs where id = p_job_id;
  if v_employer_id is null then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  if p_approve and not public.is_employer_verified(v_employer_id) then
    raise exception 'Cannot approve a job whose employer is not verified'
      using errcode = '42501';
  end if;

  update public.jobs
     set status = v_status,
         rejection_reason = case when p_approve then null else p_reason end
   where id = p_job_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(),
    case when p_approve then 'job.approved' else 'job.rejected' end,
    'job', p_job_id, jsonb_build_object('reason', p_reason));

  return v_status;
end;
$$;

revoke all on function public.approve_job(uuid, boolean, text) from public, anon;
grant execute on function public.approve_job(uuid, boolean, text) to authenticated;

-- Administrators may act on ANY application, but they are still bound by
-- the state machine enforced in guard_application_update. This function
-- therefore performs audited *transitions*, not arbitrary rewrites.
-- Backward transitions (e.g. interview -> submitted) are rejected by the
-- trigger. If a true correction mechanism is needed later, add a separate
-- audited function with explicit staging.
create or replace function public.admin_transition_application_status(
  p_application_id uuid, p_new_status text, p_reason text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_status text;
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  if p_reason is null or length(trim(p_reason)) = 0 then
    raise exception 'A reason is required for administrator transitions'
      using errcode = '22023';
  end if;
  if length(p_reason) > 1000 then
    raise exception 'Reason too long (max 1000 characters)'
      using errcode = '22023';
  end if;
  if p_new_status is null then
    raise exception 'Status is required' using errcode = '22004';
  end if;
  if p_new_status not in
       ('submitted','under_review','shortlisted','interview','selected','rejected') then
    raise exception 'Invalid status value' using errcode = '22023';
  end if;

  select status into v_old_status
    from public.applications where id = p_application_id;
  if not found then
    raise exception 'Application not found' using errcode = 'P0002';
  end if;

  update public.applications set status = p_new_status where id = p_application_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(), 'application.admin_status_transition',
    'application', p_application_id,
    jsonb_build_object('from', v_old_status, 'to', p_new_status, 'reason', p_reason));

  return p_new_status;
end;
$$;

revoke all on function public.admin_transition_application_status(uuid, text, text)
  from public, anon;
grant execute on function public.admin_transition_application_status(uuid, text, text)
  to authenticated;

-- ---------------- indexes ----------------

create index jobs_status_expires_idx on public.jobs (status, expires_at);
create index jobs_employer_idx       on public.jobs (employer_id);
create index applications_job_idx    on public.applications (job_id);
create index applications_cand_idx   on public.applications (candidate_id);
create index employers_profile_idx   on public.employers (profile_id);
create index audit_logs_entity_idx   on public.audit_logs (entity_type, entity_id);

-- END OF 001_init.sql (v3.3)