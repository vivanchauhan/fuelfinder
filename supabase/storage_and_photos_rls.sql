-- =============================================================================
-- Storage & public.photos RLS Hardening (MIRRORS LIVE PRODUCTION)
-- =============================================================================

-- 1. Narrow SECURITY DEFINER helper so rollback DELETE checks ALL public.photos
--    rows regardless of caller RLS visibility (prevents deleting referenced objects).
create or replace function public.is_photo_path_referenced(p_storage_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.photos ph
    where ph.storage_path = p_storage_path
  );
$$;

revoke execute on function public.is_photo_path_referenced(text) from public, anon;
grant execute on function public.is_photo_path_referenced(text) to authenticated, service_role;

-- 2. Super-admin Storage DELETE policy (exact lowercase bucket_id 'pump-images')
drop policy if exists "Super admins can delete pump image objects" on storage.objects;
create policy "Super admins can delete pump image objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'pump-images'
    and public.is_super_admin()
  );

-- 3. Hardened Storage INSERT policy (explicitly qualify storage.objects.name
--    because public.pumps also has a `name` column).
drop policy if exists "Authenticated users can upload pump images" on storage.objects;
create policy "Authenticated users can upload pump images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'pump-images'
    and (storage.foldername(storage.objects.name))[1] = 'pumps'
    and (
      public.is_super_admin()
      or exists (
        select 1
        from public.pumps p
        where p.id::text = (storage.foldername(storage.objects.name))[2]
          and p.added_by = (select auth.uid())
          and p.status in ('pending', 'hidden')
      )
    )
  );

-- 4. Narrow uploader rollback DELETE (only unreferenced objects on their own
--    pending/hidden pump; checks via SECURITY DEFINER helper).
drop policy if exists "Uploaders can rollback unreferenced pump image objects" on storage.objects;
create policy "Uploaders can rollback unreferenced pump image objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'pump-images'
    and (storage.foldername(storage.objects.name))[1] = 'pumps'
    and exists (
      select 1
      from public.pumps p
      where p.id::text = (storage.foldername(storage.objects.name))[2]
        and p.added_by = (select auth.uid())
        and p.status in ('pending', 'hidden')
    )
    and not public.is_photo_path_referenced(storage.objects.name)
  );

-- 5. Unique Storage path constraint on public.photos
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.photos'::regclass
      and conname = 'photos_storage_path_key'
  ) then
    alter table public.photos
      add constraint photos_storage_path_key unique (storage_path);
  end if;
end $$;

-- 6. Hardened public.photos INSERT policy (path prefix matches pump_id + ownership)
drop policy if exists "Authenticated users can upload photo metadata" on public.photos;
create policy "Authenticated users can upload photo metadata"
  on public.photos
  for insert
  to authenticated
  with check (
    uploaded_by = (select auth.uid())
    and storage_path like ('pumps/' || pump_id::text || '/%')
    and (
      public.is_super_admin()
      or exists (
        select 1
        from public.pumps p
        where p.id = pump_id
          and p.added_by = (select auth.uid())
          and p.status in ('pending', 'hidden')
      )
    )
  );
