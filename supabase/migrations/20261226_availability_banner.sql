-- DyPortfolio Dual Home Status Banners (Looking For + Commissions)
-- Run AFTER:
--   1. 20261119_initial_schema_and_rls.sql
--   2. 20261221_portfolio_v2_phases.sql
--   3. 20261225_project_links_and_demo_video.sql
--   4. 20261225_rls_hardening_and_rpcs.sql
--   5. 20261226_profile_avatar_storage.sql
--   6. 20261226_project_app_metadata.sql
--   7. 20261226_contact_settings.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

alter table public.contact_settings
  add column if not exists looking_for_enabled boolean default false,
  add column if not exists looking_for_status text check (
    looking_for_status is null
    or looking_for_status in ('OJT', 'INTERNSHIP', 'WORK')
  ),
  add column if not exists looking_for_note text,
  add column if not exists looking_for_contact_url text,
  add column if not exists commissions_enabled boolean default false,
  add column if not exists commissions_status text check (
    commissions_status is null
    or commissions_status in ('OPEN', 'LIMITED', 'WAITLIST')
  ),
  add column if not exists commissions_note text,
  add column if not exists commissions_contact_url text;
