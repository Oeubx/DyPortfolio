-- DyPortfolio v1.2.1: Project Build Mode, About Me Dynamic Layout & Compact Display, Games Category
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
--  10. 20261228_about_me_settings.sql
--  11. 20261228_projects_commissions_tiers.sql
--  12. 20261229_contact_most_active.sql
--  13. 20261229_projects_tags_and_education_meta.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. RESUME_ITEMS: PROJECT BUILD MODE (MANUAL VS AI-ASSISTED)
-- ============================================================================
alter table public.resume_items
  add column if not exists build_mode text;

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
      and pg_get_constraintdef(con.oid) ilike '%build_mode%'
  loop
    execute format('alter table public.resume_items drop constraint if exists %I', constraint_name);
  end loop;
end $$;

alter table public.resume_items
  add constraint resume_items_build_mode_check
  check (build_mode is null or build_mode in ('manual', 'ai_assisted'));

-- ============================================================================
-- 2. CONTACT_SETTINGS: DYNAMIC ABOUT ME 2-COLUMN LAYOUT & COMPACT DISPLAY
-- ============================================================================
alter table public.contact_settings
  add column if not exists about_paired_enabled boolean default true,
  add column if not exists about_paired_left text default 'skills',
  add column if not exists about_paired_right text default 'education',
  add column if not exists about_show_skill_notes boolean default true,
  add column if not exists about_show_education_address boolean default true,
  add column if not exists about_show_education_bullets boolean default true;

-- ============================================================================
-- 3. PERSONAL_DETAILS: GAMES CATEGORY & BASIC GAMING METADATA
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
      and rel.relname = 'personal_details'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%category%'
  loop
    execute format('alter table public.personal_details drop constraint if exists %I', constraint_name);
  end loop;
end $$;

alter table public.personal_details
  add constraint personal_details_category_check
  check (category in ('language', 'hobby', 'interest', 'custom', 'game'));

alter table public.personal_details
  add column if not exists game_rank text,
  add column if not exists game_id text,
  add column if not exists description text;
