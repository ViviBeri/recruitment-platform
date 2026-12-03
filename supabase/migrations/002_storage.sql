-- ============================================================
-- 002_storage.sql — policies for private 'resumes' bucket
-- Run after the bucket exists and 001_init.sql has succeeded.
-- ============================================================

create policy "resumes bucket: upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and array_length(storage.foldername(name), 1) = 1
    and pg_catalog.strpos(name, '..') = 0
    and lower(name) ~ '\\.(pdf|doc|docx)$'
    and case
          when (metadata->>'size') ~ '^[0-9]{1,9}$'
            then (metadata->>'size')::bigint between 1 and 5242880
          else false
        end
    and metadata->>'mimetype' in (
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'candidate'
    )
  );

create policy "resumes bucket: own read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "resumes bucket: own delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- END OF 002_storage.sql