-- =============================================================================
-- HARDENED REJECTED-PUMP CLEANUP SYSTEM (PRODUCTION AUDIT — DO NOT AUTO-DEPLOY)
-- =============================================================================
-- Architecture: Transactional Outbox / Durable Storage Cleanup Queue
--
-- IMPORTANT — PERMANENT DATA LOSS DISCLOSURE:
--   Deleting a pump row permanently deletes the following dependent records:
--   Via ON DELETE CASCADE (verified in pg_constraint):
--     - public.edits                   (ALL edit suggestions for this pump)
--     - public.fuel_availability_votes (ALL community votes for this pump)
--     - public.photos                  (photo metadata rows only)
--     - public.reports                 (ALL user reports for this pump — LOST)
--     - public.saved_pumps             (ALL user bookmarks for this pump)
--     - public.verification_logs       (ALL moderation history — LOST)
--   Via explicit DELETE in the same transaction:
--     - public.pump_fuels
--     - public.pump_services
--   Actual Storage objects in bucket `pump-images` (verified against
--   src/lib/supabase/buckets.ts) are removed asynchronously via the Edge
--   Function draining `public.storage_cleanup_queue`.
--
-- Protected statuses (NEVER auto-deleted):
--   - pending, verified, temporarily_closed, permanently_closed
--   - hidden when verified_at IS NOT NULL
--            OR updated_at IS NULL
--            OR any verification_logs row has action = 'approved'
--            OR latest verification_logs.action IS DISTINCT FROM 'rejected'
--
-- Retention timestamp:
--   Measured from `pumps.updated_at`. NOTE: `AdminService.rejectPump()` sets
--   `updated_at = now()` on rejection, and any user edit/resubmission must also
--   update `updated_at` (recommended: add a BEFORE UPDATE trigger on `pumps`).
--
-- Recommended SEPARATE schedules (do NOT activate until staging tests pass):
--   1. Daily expiration (`mode: "expire"`):   `0 3 * * *`    (08:30 AM IST)
--   2. Storage worker   (`mode: "storage"`):  `*/15 * * * *` (every 15 min)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Durable Storage Cleanup Queue (with claim_token ownership)
-- -----------------------------------------------------------------------------
create table if not exists public.storage_cleanup_queue (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null check (bucket_id <> ''),
  storage_path text not null check (storage_path <> ''),
  pump_id uuid not null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'deleted', 'failed')),
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 8 check (max_attempts > 0),
  claim_token uuid,
  next_retry_at timestamptz not null default now(),
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint storage_cleanup_queue_bucket_path_key unique (bucket_id, storage_path)
);

-- Migration compatibility if table was created without `claim_token`.
alter table public.storage_cleanup_queue
  add column if not exists claim_token uuid;

alter table public.storage_cleanup_queue enable row level security;

create index if not exists idx_storage_cleanup_queue_ready
  on public.storage_cleanup_queue (status, next_retry_at)
  where status in ('pending', 'failed');

create index if not exists idx_storage_cleanup_queue_stalled
  on public.storage_cleanup_queue (status, updated_at)
  where status = 'processing';

-- -----------------------------------------------------------------------------
-- 2. Cleanup Audit Log (guarantees <= 1 notification per deleted pump)
-- -----------------------------------------------------------------------------
create table if not exists public.cleanup_audit_log (
  pump_id uuid primary key,
  pump_name text not null,
  added_by uuid,
  enqueued_photo_count integer not null default 0,
  deleted_at timestamptz not null default now(),
  notification_sent boolean not null default false
);

alter table public.cleanup_audit_log enable row level security;

-- -----------------------------------------------------------------------------
-- Migration compatibility: drop older incompatible function signatures first
-- -----------------------------------------------------------------------------
drop function if exists public.cleanup_expired_pumps();
drop function if exists public.cleanup_expired_rejected_pumps();
drop function if exists public.get_expired_rejected_pumps(integer);
drop function if exists public.delete_expired_rejected_pump(uuid, integer);
drop function if exists public.claim_storage_cleanup_batch(integer);
drop function if exists public.complete_storage_cleanup_item(uuid);
drop function if exists public.fail_storage_cleanup_item(uuid, text);

-- Ensure public.pumps.updated_at is maintained on every UPDATE (only creates
-- the trigger if no non-internal BEFORE UPDATE trigger referencing updated_at
-- already exists on public.pumps).
create or replace function public.set_pumps_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger t
    join pg_proc p on p.oid = t.tgfoid
    where t.tgrelid = 'public.pumps'::regclass
      and not t.tgisinternal
      and pg_get_functiondef(p.oid) ilike '%updated_at%'
  ) then
    create trigger trg_pumps_set_updated_at
      before update on public.pumps
      for each row
      execute function public.set_pumps_updated_at();
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 3. Candidate Selector (NULL-safe, fail-closed, bounded, >= 14d retention)
-- -----------------------------------------------------------------------------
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
  join latest_log ll on ll.pump_id = p.id
  where p.status is not distinct from 'hidden'
    and p.is_active is not distinct from false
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
  order by p.updated_at asc, p.id asc
  limit p_limit;
end;
$$;

revoke execute
  on function public.get_expired_rejected_pumps(integer, integer)
  from public, anon, authenticated;

grant execute
  on function public.get_expired_rejected_pumps(integer, integer)
  to service_role;

-- -----------------------------------------------------------------------------
-- 4. Atomic, Row-Locked Pump Deletion + Queue Enqueue + Deduped Notification
-- -----------------------------------------------------------------------------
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
  v_enqueued integer := 0;
  v_audit_inserted integer := 0;
  v_notified boolean := false;
begin
  if p_retention_days is null or p_retention_days < 14 then
    raise exception 'p_retention_days must be >= 14 (got %)', p_retention_days;
  end if;

  if p_bucket_id is null or btrim(p_bucket_id) = '' then
    raise exception 'p_bucket_id must be a non-empty bucket identifier';
  end if;

  -- Lock target pump row FIRST to serialize against concurrent moderation.
  select
    p.id,
    p.name,
    p.added_by,
    p.status,
    p.is_active,
    p.verified_at,
    p.updated_at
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

  -- NULL-safe, fail-closed eligibility checks BEFORE any destructive write.
  if v_pump.status is distinct from 'hidden'
     or v_pump.is_active is distinct from false
     or v_pump.verified_at is not null
     or v_pump.updated_at is null
     or v_pump.updated_at >= now() - make_interval(days => p_retention_days)
  then
    return jsonb_build_object(
      'deleted', false,
      'reason', 'ineligible_pump_state',
      'enqueued_photos', 0
    );
  end if;

  -- Protect any pump that was EVER approved in verification_logs.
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

  -- Confirm latest moderation action is strictly 'rejected'.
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

  -- Enqueue photo objects atomically in the SAME transaction.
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

  -- Record audit row atomically (unique pump_id prevents duplicate notices).
  insert into public.cleanup_audit_log (
    pump_id,
    pump_name,
    added_by,
    enqueued_photo_count,
    notification_sent
  )
  values (
    v_pump.id,
    v_pump.name,
    v_pump.added_by,
    v_enqueued,
    false
  )
  on conflict (pump_id) do nothing;

  get diagnostics v_audit_inserted = row_count;

  -- Delete dependent rows not listed in pg_constraint cascade output.
  delete from public.pump_fuels where pump_id = p_pump_id;
  delete from public.pump_services where pump_id = p_pump_id;

  -- Delete pump row (cascades edits, fuel_availability_votes, photos,
  -- reports, saved_pumps, verification_logs — reports & history are LOST).
  delete from public.pumps where id = p_pump_id;

  -- Insert at most ONE notification per deleted pump.
  -- Verified against src/types/database.ts: required columns are
  -- (user_id, title, body); optional: (id, is_read, created_at).
  if v_audit_inserted > 0 and v_pump.added_by is not null then
    insert into public.notifications (
      user_id,
      title,
      body,
      is_read
    )
    values (
      v_pump.added_by,
      'Rejected station removed',
      format(
        'Your rejected submission "%s" was automatically deleted after %s days with no updates.',
        v_pump.name,
        p_retention_days
      ),
      false
    );

    update public.cleanup_audit_log
    set notification_sent = true
    where pump_id = p_pump_id;

    v_notified := true;
  end if;

  return jsonb_build_object(
    'deleted', true,
    'enqueued_photos', v_enqueued,
    'notified', v_notified
  );
end;
$$;

revoke execute
  on function public.delete_expired_rejected_pump(uuid, integer, text)
  from public, anon, authenticated;

grant execute
  on function public.delete_expired_rejected_pump(uuid, integer, text)
  to service_role;

-- -----------------------------------------------------------------------------
-- 5. Storage Queue Claim / Complete / Fail RPCs (with claim_token CAS)
-- -----------------------------------------------------------------------------
create or replace function public.claim_storage_cleanup_batch(
  p_batch_size integer default 50
)
returns table (
  id uuid,
  bucket_id text,
  storage_path text,
  pump_id uuid,
  claim_token uuid,
  attempts integer,
  max_attempts integer
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_batch_size is null or p_batch_size < 1 or p_batch_size > 200 then
    raise exception 'p_batch_size must be between 1 and 200 (got %)', p_batch_size;
  end if;

  -- Finalize stalled 'processing' items that have exhausted max_attempts so
  -- they transition to a terminal 'failed' state instead of staying stuck.
  update public.storage_cleanup_queue q
  set
    status = 'failed',
    claim_token = null,
    last_error = coalesce(
      q.last_error,
      'Exhausted max_attempts after stalled processing lease'
    ),
    updated_at = now()
  where q.status = 'processing'
    and q.attempts >= q.max_attempts
    and q.updated_at < now() - interval '15 minutes';

  return query
  with candidates as (
    select q.id
    from public.storage_cleanup_queue q
    where (
      q.status in ('pending', 'failed')
      and q.attempts < q.max_attempts
      and q.next_retry_at <= now()
    )
    or (
      -- Reclaim stalled 'processing' items still below max_attempts.
      q.status = 'processing'
      and q.attempts < q.max_attempts
      and q.updated_at < now() - interval '15 minutes'
    )
    order by q.next_retry_at asc, q.created_at asc
    limit p_batch_size
    for update skip locked
  )
  update public.storage_cleanup_queue q
  set
    status = 'processing',
    claim_token = gen_random_uuid(),
    attempts = q.attempts + 1,
    updated_at = now()
  from candidates c
  where q.id = c.id
  returning
    q.id,
    q.bucket_id,
    q.storage_path,
    q.pump_id,
    q.claim_token,
    q.attempts,
    q.max_attempts;
end;
$$;

revoke execute
  on function public.claim_storage_cleanup_batch(integer)
  from public, anon, authenticated;

grant execute
  on function public.claim_storage_cleanup_batch(integer)
  to service_role;

create or replace function public.complete_storage_cleanup_item(
  p_id uuid,
  p_claim_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if p_claim_token is null then
    raise exception 'p_claim_token is required';
  end if;

  -- Compare-and-set: stale workers cannot overwrite a newer claim.
  update public.storage_cleanup_queue
  set
    status = 'deleted',
    claim_token = null,
    last_error = null,
    deleted_at = now(),
    updated_at = now()
  where id = p_id
    and status = 'processing'
    and claim_token = p_claim_token;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

revoke execute
  on function public.complete_storage_cleanup_item(uuid, uuid)
  from public, anon, authenticated;

grant execute
  on function public.complete_storage_cleanup_item(uuid, uuid)
  to service_role;

create or replace function public.fail_storage_cleanup_item(
  p_id uuid,
  p_claim_token uuid,
  p_error text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempts integer;
  v_updated integer;
begin
  if p_claim_token is null then
    raise exception 'p_claim_token is required';
  end if;

  select q.attempts
  into v_attempts
  from public.storage_cleanup_queue q
  where q.id = p_id
    and q.status = 'processing'
    and q.claim_token = p_claim_token
  for update;

  if not found then
    return false;
  end if;

  -- Exponential backoff: 5m, 10m, 20m, 40m, 80m, 160m, 320m (capped).
  update public.storage_cleanup_queue
  set
    status = 'failed',
    claim_token = null,
    last_error = left(coalesce(p_error, 'Unknown storage error'), 1000),
    next_retry_at = now() + (interval '5 minutes' * power(2, least(greatest(v_attempts - 1, 0), 6))),
    updated_at = now()
  where id = p_id
    and status = 'processing'
    and claim_token = p_claim_token;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

revoke execute
  on function public.fail_storage_cleanup_item(uuid, uuid, text)
  from public, anon, authenticated;

grant execute
  on function public.fail_storage_cleanup_item(uuid, uuid, text)
  to service_role;

-- -----------------------------------------------------------------------------
-- 6. Recommended Schedules (DO NOT ACTIVATE UNTIL STAGING VALIDATION PASSES)
-- -----------------------------------------------------------------------------
-- First unschedule old jobs cleanly (only if present):
--   select cron.unschedule(jobid)
--   from cron.job
--   where jobname in ('cleanup-expired-rejected-pumps', 'cleanup-expired-pumps');
--
-- Schedule 1 (Daily at 03:00 UTC / 08:30 AM IST): POST with {"mode":"expire"}
-- Schedule 2 (Every 15 minutes `*/15 * * * *`):   POST with {"mode":"storage"}
-- Both require header: Authorization: Bearer <CLEANUP_CRON_SECRET>
