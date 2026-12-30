-- DyPortfolio Projects Tag Cleanup, Education Icons/Maps & Personal Details Org Links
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
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. EDUCATION SCHOOL ICON & GOOGLE MAPS HYPERLINK COLUMNS
-- ============================================================================
alter table public.resume_items
  add column if not exists school_icon_url text,
  add column if not exists location_url text;

-- ============================================================================
-- 2. PERSONAL DETAILS ORGANIZATION / VOLUNTEERISM PROFILE LINK
-- ============================================================================
alter table public.personal_details
  add column if not exists link_url text;

-- ============================================================================
-- 3. NORMALIZE LEGACY 'Skill' / 'Skills' PROJECT TAGS INTO 'Agent Skills'
-- ============================================================================
update public.resume_items
set
  tags = (
    select coalesce(array_agg(distinct
      case
        when lower(trim(t)) in ('skill', 'skills', 'agent skills') then 'Agent Skills'
        else trim(t)
      end
    ), '{}')
    from unnest(coalesce(tags, '{}')) as t
    where trim(t) <> ''
  ),
  tech_stack = (
    select coalesce(array_agg(distinct
      case
        when lower(trim(t)) in ('skill', 'skills', 'agent skills') then 'Agent Skills'
        else trim(t)
      end
    ), '{}')
    from unnest(coalesce(tech_stack, '{}')) as t
    where trim(t) <> ''
  )
where category = 'project';
