# Two-Session Concurrency Test & Staging Deployment Checklist

Run against an **isolated staging** Supabase/PostgreSQL database only.

## 1. Two-Session Concurrency Test (`FOR UPDATE` Ordering)

Seed one eligible rejected pump (`<PUMP_ID>`): `status='hidden'`, `is_active=false`, `verified_at IS NULL`, `updated_at = now() - interval '15 days'`, with a single `verification_logs` row (`action='rejected'`).

### Case A: Approval-first ordering
- **Session A**:
  ```sql
  begin;
  update public.pumps
  set status = 'verified', is_active = true, verified_at = now()
  where id = '<PUMP_ID>';
  -- hold transaction open!
  ```
- **Session B**:
  ```sql
  select public.delete_expired_rejected_pump('<PUMP_ID>', 14, 'pump-images');
  -- blocks waiting for Session A's row lock
  ```
- **Session A**: `commit;`
- **Expected in Session B**: returns `{"deleted": false, "reason": "ineligible_pump_state", "enqueued_photos": 0}`. Pump, `pump_fuels`, `pump_services`, and `photos` remain intact.

### Case B: Deletion-first ordering
- **Session A**:
  ```sql
  begin;
  select public.delete_expired_rejected_pump('<PUMP_ID>', 14, 'pump-images');
  -- returns {"deleted": true, ...}, hold transaction open!
  ```
- **Session B**:
  ```sql
  update public.pumps
  set status = 'verified', is_active = true, verified_at = now()
  where id = '<PUMP_ID>'
  returning id;
  -- blocks waiting for Session A's row lock
  ```
- **Session A**: `commit;`
- **Expected in Session B**: returns **0 rows** (`AdminService.approvePump()` throws `"Station not found or was already deleted."`). Photo paths are safely queued in `public.storage_cleanup_queue`.

## 2. Exact Local / Staging Validation Commands

```powershell
# TypeScript check
npx tsc --noEmit

# Deno check (where Deno is installed)
deno check supabase/functions/cleanup-rejected-pumps/index.ts

# Run SQL test suite against STAGING only (rolled back automatically)
psql "$STAGING_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rejected_pumps_cleanup.test.sql

# Unauthorized request test (must return HTTP 401)
curl -i -X POST "$STAGING_FUNCTION_URL" -H "Authorization: Bearer wrong-secret"
```

## 3. Staging Deployment Checklist
1. Confirm Storage bucket ID is exact lowercase `pump-images` in Supabase Dashboard → Storage.
2. Verify Storage RLS allows uploads only to `pumps/<pump_id>/*` by authenticated users (and prevents overwriting existing objects with `upsert: false`).
3. Apply `supabase/rejected_pumps_cleanup.sql` in **staging** first.
4. Set secrets: `CLEANUP_CRON_SECRET` (random 32+ bytes) and verify `verify_jwt = false` in `supabase/config.toml`.
5. Deploy: `supabase functions deploy cleanup-rejected-pumps --no-verify-jwt`.
6. Run `curl` tests for `401` (bad token), `{"mode":"expire"}`, and `{"mode":"storage"}`.
7. Only after staging sign-off, configure two separate `pg_cron` schedules:
   - Daily `0 3 * * *` UTC (08:30 AM IST): `POST {"mode":"expire"}`
   - Every 15 min `*/15 * * * *`: `POST {"mode":"storage"}`
