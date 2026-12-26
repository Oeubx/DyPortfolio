# DP-M1-F1: PostgreSQL Schema & Migrations

## Overview
Defines the ordered, idempotent Supabase PostgreSQL schema covering `profiles`, `resume_items`, `certificates`, `personal_details`, `languages`, `skills`, `download_logs`, and `contact_settings` (including dual Home status banners).

## Key Files
- [`../../../supabase/migrations/20261119_initial_schema_and_rls.sql`](../../../supabase/migrations/20261119_initial_schema_and_rls.sql)
- [`../../../supabase/migrations/20261221_portfolio_v2_phases.sql`](../../../supabase/migrations/20261221_portfolio_v2_phases.sql)
- [`../../../supabase/migrations/20261225_project_links_and_demo_video.sql`](../../../supabase/migrations/20261225_project_links_and_demo_video.sql)
- [`../../../supabase/migrations/20261225_rls_hardening_and_rpcs.sql`](../../../supabase/migrations/20261225_rls_hardening_and_rpcs.sql)
- [`../../../supabase/migrations/20261226_profile_avatar_storage.sql`](../../../supabase/migrations/20261226_profile_avatar_storage.sql)
- [`../../../supabase/migrations/20261226_project_app_metadata.sql`](../../../supabase/migrations/20261226_project_app_metadata.sql)
- [`../../../supabase/migrations/20261226_contact_settings.sql`](../../../supabase/migrations/20261226_contact_settings.sql)
- [`../../../supabase/migrations/20261226_availability_banner.sql`](../../../supabase/migrations/20261226_availability_banner.sql)

## Acceptance Criteria
- Every migration is idempotent (`if not exists`, `drop policy if exists`, `on conflict do nothing`) and executes cleanly in chronological order.
