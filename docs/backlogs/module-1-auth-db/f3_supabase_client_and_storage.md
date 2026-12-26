# DP-M1-F3: Supabase Client, Storage & RPCs

## Overview
Provides the typed `dataService` layer for live Supabase queries, full Admin CRUD, `display_order` reordering, public `avatars` & `certificates` Storage uploads/resets, and `contact_settings` resolution over generalized defaults.

## Key Files
- [`../../../src/lib/supabaseClient.ts`](../../../src/lib/supabaseClient.ts)
- [`../../../src/lib/contactSettings.ts`](../../../src/lib/contactSettings.ts)
- [`../../../src/types.ts`](../../../src/types.ts)

## Acceptance Criteria
- Loads all portfolio collections live from Supabase with graceful handling when optional tables/columns (`contact_settings`, `get_public_avatar_url`) are unset.
- Supports full CRUD, visibility toggles, experience pinning (max 3), and `reorderTableItems()`.
