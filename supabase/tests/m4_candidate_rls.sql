-- M4 cross-candidate isolation regression tests.
-- Uses the unchanged M2 profiles RLS policies and disposable CI identities.
-- Required psql variables: cand (candidate A), oth (candidate B).

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'cand', true);
select set_config('m4.other_candidate_id', :'oth', true);

do $$
declare
  v_count integer;
  v_updated integer;
begin
  select count(*) into v_count
  from public.profiles
  where id = current_setting('m4.other_candidate_id')::uuid;

  if v_count = 0 then
    raise notice 'M4-RLS-READ PASS';
  else
    raise exception 'M4-RLS-READ FAIL: candidate A read candidate B profile';
  end if;

  update public.profiles
  set full_name = 'Unauthorized cross-account update'
  where id = current_setting('m4.other_candidate_id')::uuid;
  get diagnostics v_updated = row_count;

  if v_updated = 0 then
    raise notice 'M4-RLS-UPDATE PASS';
  else
    raise exception 'M4-RLS-UPDATE FAIL: candidate A updated candidate B profile';
  end if;
end
$$;
rollback;
