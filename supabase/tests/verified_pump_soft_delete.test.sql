-- =============================================================================
-- Rollback-safe SQL Tests for Verified Pump Soft-Delete & 14-Day Cleanup
-- Run ONLY in staging after applying verified_pump_soft_delete.sql.
-- =============================================================================
begin;

do $$
declare
  v_soft_id uuid := gen_random_uuid();
  v_expired_soft_id uuid := gen_random_uuid();
  v_hidden_no_marker_id uuid := gen_random_uuid();
  v_rejected_id uuid := gen_random_uuid();
  v_user_id uuid;
  v_country_id uuid;
  v_state_id uuid;
  v_city_id uuid;
  v_company_id uuid;
  v_res jsonb;
begin
  select id into v_user_id from public.users limit 1;
  select id into v_country_id from public.countries limit 1;
  select id into v_state_id from public.states limit 1;
  select id into v_city_id from public.cities limit 1;
  select id into v_company_id from public.companies limit 1;

  insert into public.pumps (
    id, name, address, country_id, state_id, city_id, company_id,
    latitude, longitude, status, is_active, verified_at, verified_by, added_by,
    updated_at, deletion_requested_at, deletion_requested_by, deletion_reason
  ) values
    -- Not yet expired (<14d since deletion_requested_at, even though updated_at is old)
    (v_soft_id, 'Soft Recent', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6101, 77.2101, 'hidden', false, now() - interval '60 days', v_user_id, v_user_id, now() - interval '20 days', now() - interval '10 days', v_user_id, 'Duplicate'),
    -- Expired soft-delete (>=14d since deletion_requested_at)
    (v_expired_soft_id, 'Soft Expired', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6102, 77.2102, 'hidden', false, now() - interval '60 days', v_user_id, v_user_id, now() - interval '1 day', now() - interval '15 days', v_user_id, 'Closed permanently'),
    -- Previously approved hidden WITHOUT deletion marker (must stay protected!)
    (v_hidden_no_marker_id, 'Hidden Approved No Marker', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6103, 77.2103, 'hidden', false, now() - interval '60 days', v_user_id, v_user_id, now() - interval '30 days', null, null, null),
    -- Existing rejected unverified submission (>=14d)
    (v_rejected_id, 'Rejected Old', 'A', v_country_id, v_state_id, v_city_id, v_company_id, 28.6104, 77.2104, 'hidden', false, null, null, v_user_id, now() - interval '15 days', null, null, null);

  insert into public.verification_logs (pump_id, action, created_at) values
    (v_soft_id, 'approved', now() - interval '60 days'),
    (v_expired_soft_id, 'approved', now() - interval '60 days'),
    (v_hidden_no_marker_id, 'approved', now() - interval '60 days'),
    (v_rejected_id, 'rejected', now() - interval '15 days');

  -- 1. Recent soft-delete (<14d) MUST be protected
  v_res := public.delete_expired_rejected_pump(v_soft_id, 14, 'pump-images');
  if (v_res->>'deleted')::boolean is distinct from false then
    raise exception 'FAIL: soft-deleted pump under 14 days was deleted: %', v_res;
  end if;

  -- 2. Previously approved hidden pump WITHOUT deletion marker MUST be protected
  v_res := public.delete_expired_rejected_pump(v_hidden_no_marker_id, 14, 'pump-images');
  if (v_res->>'deleted')::boolean is distinct from false then
    raise exception 'FAIL: approved hidden pump without marker was deleted: %', v_res;
  end if;

  -- 3. Expired soft-delete (>=14d) IS deleted with type 'admin_deleted_verified'
  v_res := public.delete_expired_rejected_pump(v_expired_soft_id, 14, 'pump-images');
  if (v_res->>'deleted')::boolean is distinct from true
     or v_res->>'deletion_type' is distinct from 'admin_deleted_verified' then
    raise exception 'FAIL: expired soft-deleted pump failed: %', v_res;
  end if;

  -- 4. Existing rejected unverified path STILL works with type 'rejected_expired'
  v_res := public.delete_expired_rejected_pump(v_rejected_id, 14, 'pump-images');
  if (v_res->>'deleted')::boolean is distinct from true
     or v_res->>'deletion_type' is distinct from 'rejected_expired' then
    raise exception 'FAIL: rejected expired path regressed: %', v_res;
  end if;

  raise notice 'ALL SOFT-DELETE TESTS PASSED (rolled back cleanly)';
end $$;

rollback;
