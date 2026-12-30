# DP-M5-F3: Personal Details, Contacts & Status Manager

## Overview
Provides real-time Admin management for Hobbies/Personal Highlights (`PersonalDetailsManager`) and the **Contacts & Status** tab (`ContactSettingsManager`) controlling emails, phone numbers, social links, and the two independent Home banners (`LOOKING FOR` + `COMMISSIONS`).

## Key Files
- [`../../../src/components/admin/PersonalDetailsManager.tsx`](../../../src/components/admin/PersonalDetailsManager.tsx)
- [`../../../src/components/admin/ContactSettingsManager.tsx`](../../../src/components/admin/ContactSettingsManager.tsx)
- [`../../../supabase/migrations/20261226_contact_settings.sql`](../../../supabase/migrations/20261226_contact_settings.sql)
- [`../../../supabase/migrations/20261226_availability_banner.sql`](../../../supabase/migrations/20261226_availability_banner.sql)

## Acceptance Criteria
- Hobbies/details support Add, Edit, Toggle Visibility, Delete, and Reorder.
- Contacts & Status saves cleanly to `public.contact_settings` and updates Home, Footer, and Resume exports immediately.
