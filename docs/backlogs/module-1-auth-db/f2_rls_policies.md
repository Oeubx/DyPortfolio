# DP-M1-F2: Row Level Security (RLS) Policies

## Overview
Enforces least-privilege access across all Supabase tables and Storage buckets via the centralized `public.is_admin()` helper.

## Key Files
- [`../../../supabase/migrations/20261225_rls_hardening_and_rpcs.sql`](../../../supabase/migrations/20261225_rls_hardening_and_rpcs.sql)
- [`../../../supabase/migrations/20261226_profile_avatar_storage.sql`](../../../supabase/migrations/20261226_profile_avatar_storage.sql)
- [`../../../supabase/migrations/20261226_contact_settings.sql`](../../../supabase/migrations/20261226_contact_settings.sql)

## Acceptance Criteria
- Public (`anon`) callers can only read active/visible portfolio rows and `public.contact_settings`, and submit telemetry via RPCs.
- All `INSERT`, `UPDATE`, `DELETE`, and Storage write operations require `public.is_admin()`.
