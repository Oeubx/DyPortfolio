# DP-M6-F2: Database Seed & Ordered Migrations

## Overview
Provides a complete, ordered set of idempotent SQL migrations and an optional starter seed script so any developer can bootstrap a fresh Supabase backend in minutes.

## Key Files
- [`../../../supabase/seed.sql`](../../../supabase/seed.sql)
- [`../../../supabase/migrations/20261119_initial_schema_and_rls.sql`](../../../supabase/migrations/20261119_initial_schema_and_rls.sql)
- [`../../../supabase/migrations/20261226_contact_settings.sql`](../../../supabase/migrations/20261226_contact_settings.sql)
- [`../../../supabase/migrations/20261226_availability_banner.sql`](../../../supabase/migrations/20261226_availability_banner.sql)

## Acceptance Criteria
- Running migrations 1–8 in chronological order followed by optional `seed.sql` initializes a complete, working Supabase backend.
