# FuelFinder Launch Checklist

## Environment Variables
Set these in `.env.local` (dev) and your hosting provider / GitHub Actions secrets:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_MAPBOX_TOKEN` (enables interactive map view on `/explore` and pin picker in `/add-pump`)
- `NEXT_PUBLIC_APP_URL` (used in `sitemap.ts` and `robots.ts`)

## Supabase Migrations & RLS Audit
Export the live schema into `supabase/migrations/` and verify RLS policies before launch:
- `pumps`: public can `SELECT` only `status = 'verified' AND is_active = true`; owners can view their own; only `super_admin` can approve/reject/edit any pump.
- `users`: users can update only their own `display_name` and `bio` (block self-updating `role` or `is_verified`); only `super_admin` can change roles/verification.
- `reports`: authenticated users can `INSERT` with `reported_by = auth.uid()`; only `super_admin` can `SELECT` all or update status.
- `edits`: authenticated users can `INSERT` with `user_id = auth.uid()`; only `super_admin` can `SELECT` all, approve, or reject.
- `notifications`: users can `SELECT` / `UPDATE` only rows where `user_id = auth.uid()`.
- `saved_pumps` & `fuel_availability_votes`: users can only manage rows where `user_id = auth.uid()`.
- `companies`, `fuel_types`, `services`, `fuel_prices`: public `SELECT`; only `super_admin` can `INSERT`/`UPDATE`/`DELETE`.

## Local Verification
Run outside the sandbox before pushing:
1. Delete the stray folder `F:\1Vivan\MyPractice%20Projects` if still present.
2. Run `npm run lint`
3. Run `npm run build` (also regenerates `.next/dev/types/validator.ts` cleanly)
4. Smoke-test: `/`, `/explore` (search, filters, list/map), `/pumps/[id]` (save, vote, report, directions), `/add-pump`, `/dashboard`, `/admin/*`.
