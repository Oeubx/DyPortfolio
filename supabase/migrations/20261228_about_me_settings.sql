-- DyPortfolio Configurable About Me Section Migration
-- Run AFTER:
--   1. 20261119_initial_schema_and_rls.sql
--   2. 20261221_portfolio_v2_phases.sql
--   3. 20261225_project_links_and_demo_video.sql
--   4. 20261225_rls_hardening_and_rpcs.sql
--   5. 20261226_profile_avatar_storage.sql
--   6. 20261226_project_app_metadata.sql
--   7. 20261226_contact_settings.sql
--   8. 20261226_availability_banner.sql
--   9. 20261227_profile_titles_bio.sql
--  10. 20261228_projects_commissions_tiers.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

alter table public.contact_settings
  add column if not exists about_bio text,
  add column if not exists about_location text,
  add column if not exists about_availability text;
