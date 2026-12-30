-- DyPortfolio Contact & Social Media Settings Table
-- Run AFTER:
--   1. 20261119_initial_schema_and_rls.sql
--   2. 20261221_portfolio_v2_phases.sql
--   3. 20261225_project_links_and_demo_video.sql
--   4. 20261225_rls_hardening_and_rpcs.sql
--   5. 20261226_profile_avatar_storage.sql
--   6. 20261226_project_app_metadata.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. SINGLETON CONTACT & SOCIAL SETTINGS TABLE
-- ============================================================================
create table if not exists public.contact_settings (
  id text primary key default 'default' check (id = 'default'),
  email_professional text,
  email_personal text,
  phone_primary text,
  phone_secondary text,
  social_linkedin text,
  social_github text,
  social_x text,
  social_facebook text,
  updated_at timestamp with time zone default now()
);

-- Seed the singleton row so it can be edited directly in Supabase Table Editor
-- or via the DyPortfolio Admin Portal -> Contacts tab.
insert into public.contact_settings (id)
values ('default')
on conflict (id) do nothing;

-- ============================================================================
-- 2. ROW LEVEL SECURITY (PUBLIC READ, ADMIN WRITE)
-- ============================================================================
alter table public.contact_settings enable row level security;

drop policy if exists "Allow public read contact settings" on public.contact_settings;
create policy "Allow public read contact settings"
  on public.contact_settings for select
  using (true);

drop policy if exists "Allow admin manage contact settings" on public.contact_settings;
create policy "Allow admin manage contact settings"
  on public.contact_settings for all
  using (public.is_admin())
  with check (public.is_admin());
