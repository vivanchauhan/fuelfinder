-- =============================================================================
-- SOFT-DELETE FOR VERIFIED PUMPS + 14-DAY AUTO-CLEANUP (PREPARE LOCALLY FIRST)
-- =============================================================================
-- DO NOT run automatically in production without explicit approval.
-- Reuses existing cleanup-rejected-pumps Edge Function & both active Cron jobs.
-- Zero new Edge Functions or Cron schedule changes required.
-- =============================================================================

-- 1. Add soft-deletion marker columns to public.pumps
alter table public.pumps
  add column if not exists deletion_requested_at timestamptz,
  add column if not exists deletion_requested_by uuid references public.users(id) on delete set null,
  add column if not exists deletion_reason text;

create index if not exists idx_pumps_deletion_requested
  on public.pumps (deletion_requested_at)
  where status = 'hidden'
    and is_active = false
    and deletion_requested_at is not null;

-- 2. Extend audit log to distinguish rejected vs admin-deleted verified pumps
alter table public.cleanup_audit_log
  add column if not exists deletion_type text not null default 'rejected_expired';

-- 3. Prevent non-super-admins from setting/clearing deletion markers on INSERT or
--    UPDATE, and prevent ordinary users from reactivating or changing status of
--    a soft-deleted pump.
create or replace function public.protect_pump_deletion_markers()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := coalesce(current_setting('request.jwt.claim.role', true), '');
  v_is_privileged boolean := (
    v_role = 'service_role'
    or current_user in ('postgres', 'supabase_admin')
    or public.is_super_admin()
  );
begin
  if tg_op = 'INSERT' then
    if (
      new.deletion_requested_at is not null
      or new.deletion_requested_by is not null
      or new.deletion_reason is not null
    ) and not v_is_privileged then
      raise exception 'Only super admins can set pump deletion markers.';
    end if;
    return new;
  end if;

  -- UPDATE: protect deletion markers AND block reactivating soft-deleted pumps
  if (
    new.deletion_requested_at is distinct from old.deletion_requested_at
    or new.deletion_requested_by is distinct from old.deletion_requested_by
    or new.deletion_reason is distinct from old.deletion_reason
  ) and not v_is_privileged then
    raise exception 'Only super admins can modify pump deletion markers.';
  end if;

  if old.deletion_requested_at is not null and not v_is_privileged then
    if new.status is distinct from old.status
       or new.is_active is distinct from old.is_active
    then
      raise exception 'Cannot modify status or reactivate a pump scheduled for deletion.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_pumps_protect_deletion_markers on public.pumps;
create trigger trg_pumps_protect_deletion_markers
  before insert or update on public.pumps
  for each row
  execute function public.protect_pump_deletion_markers();

-- 4. Atomic soft-delete RPC (validates super_admin server-side, locks row)
create or replace function public.request_pump_deletion(
  p_pump_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_pump record;
  v_trimmed_reason text := btrim(coalesce(p_reason, ''));
begin
  if v_uid is null or not public.is_super_admin() then
    raise exception 'Unauthorized: super_admin role required.';
  end if;

  if v_trimmed_reason = '' then
    raise exception 'Deletion reason is required.';
  end if;

  select id, name, status, is_active, verified_at, verified_by, deletion_requested_at
  into v_pump
  from public.pumps
  where id = p_pump_id
  for update;

  if not found then
    raise exception 'Station not found or was already deleted.';
  end if;

  if v_pump.deletion_requested_at is not null then
    raise exception 'Deletion has already been requested for this station.';
  end if;

  -- Preserve original verified_at / verified_by and verification_logs history.
  update public.pumps
  set
    status = 'hidden',
    is_active = false,
    deletion_requested_at = now(),
    deletion_requested_by = v_uid,
    deletion_reason = v_trimmed_reason,
    updated_at = now()
  where id = p_pump_id;

  insert into public.verification_logs (
    pump_id,
    admin_id,
    action,
    notes
  )
  values (
    p_pump_id,
    v_uid,
    'deletion_requested',
    v_trimmed_reason
  );

  return jsonb_build_object(
    'soft_deleted', true,
    'pump_id', p_pump_id,
    'deletion_requested_at', now()
  );
end;
$$;

revoke execute on function public.request_pump_deletion(uuid, text) from public, anon;
grant execute on function public.request_pump_deletion(uuid, text) to authenticated, service_role;

-- 5. Atomic restore RPC (validates super_admin server-side, locks row)
create or replace function public.restore_deleted_pump(
  p_pump_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_pump record;
begin
  if v_uid is null or not public.is_super_admin() then
    raise exception 'Unauthorized: super_admin role required.';
  end if;

  select id, name, status, is_active, deletion_requested_at
  into v_pump
  from public.pumps
  where id = p_pump_id
  for update;

  if not found then
    raise exception 'Station not found or was permanently deleted.';
  end if;

  if v_pump.deletion_requested_at is null then
    raise exception 'Station is not scheduled for deletion.';
  end if;

  update public.pumps
  set
    status = 'verified',
    is_active = true,
    deletion_requested_at = null,
    deletion_requested_by = null,
    deletion_reason = null,
    updated_at = now()
  where id = p_pump_id;

  insert into public.verification_logs (
    pump_id,
    admin_id,
    action,
    notes
  )
  values (
    p_pump_id,
    v_uid,
    'restored',
    'Restored before 14-day permanent deletion.'
  );

  return jsonb_build_object(
    'restored', true,
    'pump_id', p_pump_id
  );
end;
$$;

revoke execute on function public.restore_deleted_pump(uuid) from public, anon;
grant execute on function public.restore_deleted_pump(uuid) to authenticated, service_role;

-- 6. Extend candidate selector with TWO distinct eligibility paths
create or replace function public.get_expired_rejected_pumps(
  p_retention_days integer default 14,
  p_limit integer default 25
)
returns table (
  pump_id uuid,
  pump_name text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_retention_days is null or p_retention_days < 14 then
    raise exception 'p_retention_days must be >= 14 (got %)', p_retention_days;
  end if;

  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'p_limit must be between 1 and 100 (got %)', p_limit;
  end if;

  return query
  with latest_log as (
    select distinct on (vl.pump_id)
      vl.pump_id,
      vl.action
    from public.verification_logs vl
    order by vl.pump_id, vl.created_at desc nulls last, vl.id desc
  )
  select
    p.id as pump_id,
    p.name as pump_name
  from public.pumps p
  left join latest_log ll on ll.pump_id = p.id
  where p.status is not distinct from 'hidden'
    and p.is_active is not distinct from false
    and (
      -- Path A: Existing rejected unverified submissions (unchanged semantics)
      (
        p.deletion_requested_at is null
        and p.verified_at is null
        and p.updated_at is not null
        and p.updated_at < now() - make_interval(days => p_retention_days)
        and ll.action is not distinct from 'rejected'
        and not exists (
          select 1
          from public.verification_logs vl_approved
          where vl_approved.pump_id = p.id
            and vl_approved.action is not distinct from 'approved'
        )
      )
      or
      -- Path B: Explicitly soft-deleted verified pumps (uses deletion_requested_at)
      (
        p.deletion_requested_at is not null
        and p.deletion_requested_by is not null
        and btrim(coalesce(p.deletion_reason, '')) <> ''
        and p.deletion_requested_at < now() - make_interval(days => p_retention_days)
      )
    )
  order by coalesce(p.deletion_requested_at, p.updated_at) asc, p.id asc
  limit p_limit;
end;
$$;

revoke execute on function public.get_expired_rejected_pumps(integer, integer) from public, anon, authenticated;
grant execute on function public.get_expired_rejected_pumps(integer, integer) to service_role;

-- 7. Extend atomic deletion RPC to support both paths & distinct audit/notices
create or replace function public.delete_expired_rejected_pump(
  p_pump_id uuid,
  p_retention_days integer default 14,
  p_bucket_id text default 'pump-images'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pump record;
  v_latest_action text;
  v_ever_approved boolean;
  v_is_soft_deleted_path boolean := false;
  v_deletion_type text;
  v_enqueued integer := 0;
  v_audit_inserted integer := 0;
  v_notified boolean := false;
  v_notif_title text;
  v_notif_body text;
begin
  if p_retention_days is null or p_retention_days < 14 then
    raise exception 'p_retention_days must be >= 14 (got %)', p_retention_days;
  end if;

  if p_bucket_id is null or btrim(p_bucket_id) = '' then
    raise exception 'p_bucket_id must be a non-empty bucket identifier';
  end if;

  -- Lock row FIRST to serialize against restore_deleted_pump / moderation.
  select
    p.id,
    p.name,
    p.added_by,
    p.status,
    p.is_active,
    p.verified_at,
    p.updated_at,
    p.deletion_requested_at,
    p.deletion_requested_by,
    p.deletion_reason
  into v_pump
  from public.pumps p
  where p.id = p_pump_id
  for update;

  if not found then
    return jsonb_build_object(
      'deleted', false,
      'reason', 'not_found',
      'enqueued_photos', 0
    );
  end if;

  if v_pump.status is distinct from 'hidden'
     or v_pump.is_active is distinct from false
  then
    return jsonb_build_object(
      'deleted', false,
      'reason', 'ineligible_pump_state',
      'enqueued_photos', 0
    );
  end if;

  if v_pump.deletion_requested_at is not null then
    -- Path B: Explicit admin soft-delete (measured strictly from deletion_requested_at)
    if v_pump.deletion_requested_by is null
       or btrim(coalesce(v_pump.deletion_reason, '')) = ''
       or v_pump.deletion_requested_at >= now() - make_interval(days => p_retention_days)
    then
      return jsonb_build_object(
        'deleted', false,
        'reason', 'soft_delete_ineligible_or_not_expired',
        'enqueued_photos', 0
      );
    end if;

    v_is_soft_deleted_path := true;
    v_deletion_type := 'admin_deleted_verified';
    v_notif_title := 'Verified station permanently deleted';
    v_notif_body := format(
      'The station "%s" was permanently deleted %s days after administrative removal.',
      v_pump.name,
      p_retention_days
    );
  else
    -- Path A: Rejected unverified submission (all original protections preserved)
    if v_pump.verified_at is not null
       or v_pump.updated_at is null
       or v_pump.updated_at >= now() - make_interval(days => p_retention_days)
    then
      return jsonb_build_object(
        'deleted', false,
        'reason', 'ineligible_pump_state',
        'enqueued_photos', 0
      );
    end if;

    select exists (
      select 1
      from public.verification_logs vl
      where vl.pump_id = p_pump_id
        and vl.action is not distinct from 'approved'
    )
    into v_ever_approved;

    if v_ever_approved is distinct from false then
      return jsonb_build_object(
        'deleted', false,
        'reason', 'previously_approved',
        'enqueued_photos', 0
      );
    end if;

    select vl.action
    into v_latest_action
    from public.verification_logs vl
    where vl.pump_id = p_pump_id
    order by vl.created_at desc nulls last, vl.id desc
    limit 1;

    if v_latest_action is distinct from 'rejected' then
      return jsonb_build_object(
        'deleted', false,
        'reason', 'latest_action_not_rejected',
        'enqueued_photos', 0
      );
    end if;

    v_deletion_type := 'rejected_expired';
    v_notif_title := 'Rejected station removed';
    v_notif_body := format(
      'Your rejected submission "%s" was automatically deleted after %s days with no updates.',
      v_pump.name,
      p_retention_days
    );
  end if;

  -- Enqueue photo Storage objects atomically in the SAME transaction.
  insert into public.storage_cleanup_queue (
    bucket_id,
    storage_path,
    pump_id,
    status
  )
  select
    p_bucket_id,
    ph.storage_path,
    p_pump_id,
    'pending'
  from public.photos ph
  where ph.pump_id = p_pump_id
    and ph.storage_path is not null
    and btrim(ph.storage_path) <> ''
  on conflict (bucket_id, storage_path) do nothing;

  get diagnostics v_enqueued = row_count;

  -- Audit row with deletion_type (unique pump_id prevents duplicate notices).
  insert into public.cleanup_audit_log (
    pump_id,
    pump_name,
    added_by,
    enqueued_photo_count,
    notification_sent,
    deletion_type
  )
  values (
    v_pump.id,
    v_pump.name,
    v_pump.added_by,
    v_enqueued,
    false,
    v_deletion_type
  )
  on conflict (pump_id) do nothing;

  get diagnostics v_audit_inserted = row_count;

  delete from public.pump_fuels where pump_id = p_pump_id;
  delete from public.pump_services where pump_id = p_pump_id;
  delete from public.pumps where id = p_pump_id;

  if v_audit_inserted > 0 and v_pump.added_by is not null then
    insert into public.notifications (
      user_id,
      title,
      body,
      is_read
    )
    values (
      v_pump.added_by,
      v_notif_title,
      v_notif_body,
      false
    );

    update public.cleanup_audit_log
    set notification_sent = true
    where pump_id = p_pump_id;

    v_notified := true;
  end if;

  return jsonb_build_object(
    'deleted', true,
    'deletion_type', v_deletion_type,
    'enqueued_photos', v_enqueued,
    'notified', v_notified
  );
end;
$$;

revoke execute on function public.delete_expired_rejected_pump(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.delete_expired_rejected_pump(uuid, integer, text) to service_role;
