do $$
declare
  v_count integer;
begin
  if to_regclass('public.profiles') is null
     or to_regclass('public.employers') is null
     or to_regclass('public.jobs') is null
     or to_regclass('public.applications') is null
     or to_regclass('public.resumes') is null
     or to_regclass('public.audit_logs') is null then
    raise exception 'M2 schema smoke check failed: one or more expected tables are missing';
  end if;

  if not exists (
    select 1 from pg_attribute
    where attrelid = 'public.jobs'::regclass
      and attname = 'expires_at'
      and attnotnull
      and not attisdropped
  ) then
    raise exception 'M2 schema smoke check failed: jobs.expires_at is not NOT NULL';
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.jobs'::regclass
      and conname = 'jobs_expires_after_created'
  ) then
    raise exception 'M2 schema smoke check failed: chronology constraint is missing';
  end if;

  if not exists (
    select 1 from pg_proc
    where oid = 'public.admin_transition_application_status(uuid,text,text)'::regprocedure
  ) then
    raise exception 'M2 schema smoke check failed: admin transition RPC is missing';
  end if;

  select count(*) into v_count
  from pg_class
  where oid in (
    'public.profiles'::regclass,
    'public.employers'::regclass,
    'public.jobs'::regclass,
    'public.applications'::regclass,
    'public.resumes'::regclass,
    'public.audit_logs'::regclass
  )
  and relrowsecurity;

  if v_count <> 6 then
    raise exception 'M2 schema smoke check failed: RLS enabled on % of 6 public tables', v_count;
  end if;

  if not exists (
    select 1 from storage.buckets
    where id = 'resumes'
      and public = false
      and file_size_limit = 5242880
      and allowed_mime_types @> array[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ]::text[]
  ) then
    raise exception 'M2 schema smoke check failed: private resumes bucket configuration is incorrect';
  end if;

  select count(*) into v_count
  from pg_policies
  where schemaname = 'storage'
    and tablename = 'objects'
    and policyname in (
      'resumes bucket: upload',
      'resumes bucket: own read',
      'resumes bucket: own delete'
    );

  if v_count <> 3 then
    raise exception 'M2 schema smoke check failed: expected 3 storage policies, found %', v_count;
  end if;

  raise notice 'M2 migration smoke checks passed: 6 tables, RLS, expiry constraint, admin RPC, private bucket, 3 storage policies';
end;
$$;
