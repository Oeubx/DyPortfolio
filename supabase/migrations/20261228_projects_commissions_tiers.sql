-- DyPortfolio Projects, Commissions Pricing, Experience Types & Tier Durations Migration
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
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. RESUME_ITEMS: CO-DEVELOPER ORIGIN, PROJECT ROLE & EMPLOYMENT TYPE
-- ============================================================================
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'resume_items'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%project_origin%'
  loop
    execute format('alter table public.resume_items drop constraint if exists %I', constraint_name);
  end loop;
end $$;

alter table public.resume_items
  add constraint resume_items_project_origin_check
  check (project_origin in ('commissioned', 'personal', 'co_developer'));

alter table public.resume_items
  add column if not exists project_role text,
  add column if not exists employment_type text;

-- ============================================================================
-- 2. LANGUAGES & SKILLS: OPTIONAL EXPERIENCE DURATION OVERRIDE
-- ============================================================================
alter table public.languages
  add column if not exists experience_duration text;

alter table public.skills
  add column if not exists experience_duration text;

-- ============================================================================
-- 3. CONTACT_SETTINGS: CONFIGURABLE HOME COMMISSION PRICING
-- ============================================================================
alter table public.contact_settings
  add column if not exists commission_pricing_enabled boolean default false,
  add column if not exists commission_pricing_title text,
  add column if not exists commission_pricing_note text,
  add column if not exists commission_pricing_contact_url text,
  add column if not exists commission_pricing_tiers jsonb;
