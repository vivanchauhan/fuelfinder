-- =============================================================================
-- Reproducible SQL Test Suite for Rejected-Pump Cleanup
-- Run ONLY against an isolated local or staging PostgreSQL/Supabase database.
-- Wrapped in BEGIN ... ROLLBACK so no test data persists.
-- =============================================================================

begin;

do $$
declare
  v_eligible_id uuid := gen_random_uuid();
  v_pending_id uuid := gen_random_uuid();
  v_verified_id uuid := gen_random_uuid();
  v_prev_approved_id uuid := gen_random_uuid();
  v_null_updated_id uuid := gen_random_uuid();
  v_temp_closed_id uuid := gen_random_uuid();
  v_perm_closed_id uuid := gen_random_uuid();
  v_user_id uuid;
  v_country_id uuid;
  v_state_id uuid;
  v_city_id uuid;
  v_company_id uuid;
  v_fuel_id uuid;
  v_service_id uuid;
  v_res jsonb;
  v_queue_id uuid;
  v_stale_token uuid := gen_random_uuid();
  v_active_token uuid;
  v_retry_at timestamptz;
  v_ok boolean;
  v_count integer;
  v_notif_before integer;
  v_notif_after integer;
begin
  select id into v_user_id from public.users limit 1;
  select id into v_country_id from public.countries limit 1;
  select id into v_state_id from public.states limit 1;
  select id into v_city_id from public.cities limit 1;
  select id into v_company_id from public.companies limit 1;
  select id into v_fuel_id from public.fuel_types limit 1;
  select id into v_service_id from public.services limit 1;

  if v_user_id is null or v_country_id is null or v_state_id is null
     or v_city_id is null or v_company_id is null then
    raise exception 'Seed at least 1 user, country, state, city, company in staging before running tests.';
  end if;

  -- Test 1: Retention < 14 must fail closed.
  begin
    perform public.get_expired_rejected_pumps(13, 10);
    raise exception 'FAIL: retention < 14 should have raised an exception';
  exception when raise_exception then
    if sqlerrm not like '%>= 14%' then raise; end if;
  end;

  -- Seed eligible rejected pump (> 14 days old, never approved).
  insert into public.pumps (
    id, name, address, country_id, state_id, city_id, company_id,
    latitude, longitude, status, is_active, verified_at, added_by, updated_at
  ) values (
    v_eligible_id, 'Test Eligible Rejected', 'Addr 1', v_country_id, v_state_id,
    v_city_id, v_company_id, 28.61, 77.20, 'hidden', false, null, v_user_id,
    now() - interval '15 days'
  );
  insert into public.verification_logs (pump_id, action, created_at)
  values (v_eligible_id, 'rejected', now() - interval '15 days');
  insert into public.photos (pump_id, storage_path)
  values (v_eligible_id, format('pumps/%s/test-photo.jpg', v_eligible_id));

  -- Seed ineligible pumps.
  insert into public.pumps (
    id, name, address, country_id, state_id, city_id, company_id,
    latitude, longitude, status, is_active, verified_at, added_by, updated_at
  ) values
    (v_pending_id, 'Test Pending', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6, 77.2, 'pending', true, null, v_user_id, now() - interval '40 days'),
    (v_verified_id, 'Test Verified', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6, 77.2, 'verified', true, now() - interval '40 days', v_user_id, now() - interval '40 days'),
    (v_temp_closed_id, 'Test Temp Closed', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6, 77.2, 'temporarily_closed', false, null, v_user_id, now() - interval '40 days'),
    (v_perm_closed_id, 'Test Perm Closed', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6, 77.2, 'permanently_closed', false, null, v_user_id, now() - interval '40 days'),
    (v_prev_approved_id, 'Test Prev Approved Hidden', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6, 77.2, 'hidden', false, null, v_user_id, now() - interval '40 days'),
    (v_null_updated_id, 'Test Null Updated', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6, 77.2, 'hidden', false, null, v_user_id, null);

  insert into public.verification_logs (pump_id, action, created_at) values
    (v_prev_approved_id, 'approved', now() - interval '50 days'),
    (v_prev_approved_id, 'rejected', now() - interval '40 days'),
    (v_null_updated_id, 'rejected', now() - interval '40 days');

  -- Attach dependent rows to an ineligible pump to verify they are preserved.
  insert into public.photos (pump_id, storage_path)
  values (v_prev_approved_id, format('pumps/%s/keep.jpg', v_prev_approved_id));
  if v_fuel_id is not null then
    insert into public.pump_fuels (pump_id, fuel_type_id) values (v_prev_approved_id, v_fuel_id);
  end if;
  if v_service_id is not null then
    insert into public.pump_services (pump_id, service_id) values (v_prev_approved_id, v_service_id);
  end if;

  -- Test 2: Eligible rejected pump deleted, 1 photo queued, EXACTLY 1 notification inserted.
  select count(*) into v_notif_before from public.notifications where user_id = v_user_id;
  v_res := public.delete_expired_rejected_pump(v_eligible_id, 14, 'pump-images');
  select count(*) into v_notif_after from public.notifications where user_id = v_user_id;

  if (v_res->>'deleted')::boolean is distinct from true then
    raise exception 'FAIL: eligible pump was not deleted: %', v_res;
  end if;
  if (v_res->>'enqueued_photos')::integer is distinct from 1 then
    raise exception 'FAIL: expected 1 enqueued photo: %', v_res;
  end if;
  if (v_notif_after - v_notif_before) <> 1 then
    raise exception 'FAIL: expected exactly 1 new notification, got %', (v_notif_after - v_notif_before);
  end if;

  -- Test 3: Repeated delete is idempotent (still only 1 notification & 1 audit row).
  v_res := public.delete_expired_rejected_pump(v_eligible_id, 14, 'pump-images');
  select count(*) into v_notif_after from public.notifications where user_id = v_user_id;
  if (v_res->>'deleted')::boolean is distinct from false then
    raise exception 'FAIL: repeated delete should return deleted=false: %', v_res;
  end if;
  if (v_notif_after - v_notif_before) <> 1 then
    raise exception 'FAIL: duplicate notification created on retry';
  end if;

  -- Test 4: Ineligible pumps AND all dependent rows remain untouched.
  foreach v_queue_id in array array[
    v_pending_id, v_verified_id, v_temp_closed_id,
    v_perm_closed_id, v_prev_approved_id, v_null_updated_id
  ] loop
    v_res := public.delete_expired_rejected_pump(v_queue_id, 14, 'pump-images');
    if (v_res->>'deleted')::boolean is distinct from false then
      raise exception 'FAIL: ineligible pump % was deleted: %', v_queue_id, v_res;
    end if;
  end loop;

  select count(*) into v_count from public.photos where pump_id = v_prev_approved_id;
  if v_count <> 1 then raise exception 'FAIL: ineligible pump photo was modified'; end if;
  if v_fuel_id is not null then
    select count(*) into v_count from public.pump_fuels where pump_id = v_prev_approved_id;
    if v_count <> 1 then raise exception 'FAIL: ineligible pump_fuels row was modified'; end if;
  end if;
  if v_service_id is not null then
    select count(*) into v_count from public.pump_services where pump_id = v_prev_approved_id;
    if v_count <> 1 then raise exception 'FAIL: ineligible pump_services row was modified'; end if;
  end if;

  -- Test 5: Claim ownership (CAS) + retry backoff timing.
  select id, claim_token into v_queue_id, v_active_token
  from public.claim_storage_cleanup_batch(10)
  where pump_id = v_eligible_id
  limit 1;

  if public.complete_storage_cleanup_item(v_queue_id, v_stale_token) is distinct from false then
    raise exception 'FAIL: stale claim token completed queue item';
  end if;
  if public.fail_storage_cleanup_item(v_queue_id, v_stale_token, 'stale') is distinct from false then
    raise exception 'FAIL: stale claim token failed queue item';
  end if;
  if public.fail_storage_cleanup_item(v_queue_id, v_active_token, 'temporary 503') is distinct from true then
    raise exception 'FAIL: active claim token failed to record failure';
  end if;

  select next_retry_at into v_retry_at from public.storage_cleanup_queue where id = v_queue_id;
  if v_retry_at <= now() + interval '4 minutes' then
    raise exception 'FAIL: expected backoff next_retry_at >= +4m, got %', v_retry_at;
  end if;

  -- Test 6: Final-attempt stalled processing item transitions to terminal 'failed'.
  insert into public.storage_cleanup_queue (
    bucket_id, storage_path, pump_id, status, attempts, max_attempts, claim_token, updated_at
  ) values (
    'pump-images', 'pumps/test/stalled-final.jpg', gen_random_uuid(),
    'processing', 8, 8, gen_random_uuid(), now() - interval '20 minutes'
  ) returning id into v_queue_id;

  perform public.claim_storage_cleanup_batch(10);

  select count(*) into v_count
  from public.storage_cleanup_queue
  where id = v_queue_id and status = 'failed' and claim_token is null;
  if v_count <> 1 then
    raise exception 'FAIL: stalled final-attempt row did not transition to terminal failed';
  end if;

  raise notice 'ALL SQL CLEANUP TESTS PASSED (rolled back cleanly)';
end $$;

rollback;
