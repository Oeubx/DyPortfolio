-- DyPortfolio Project App Metadata Migration
-- Run AFTER:
--   1. 20261119_initial_schema_and_rls.sql
--   2. 20261221_portfolio_v2_phases.sql
--   3. 20261225_project_links_and_demo_video.sql
--   4. 20261225_rls_hardening_and_rpcs.sql
--   5. 20261226_profile_avatar_storage.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. EXTEND RESUME_ITEMS WITH PROJECT ICON, STATUS, INSTALL URL & DESCRIPTION
-- ============================================================================
alter table public.resume_items
  add column if not exists app_icon_url text;

alter table public.resume_items
  add column if not exists app_status text default 'active'
  check (app_status in ('active', 'inactive'));

alter table public.resume_items
  add column if not exists install_url text;

alter table public.resume_items
  add column if not exists app_description text;
