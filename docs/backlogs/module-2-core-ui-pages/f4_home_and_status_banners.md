# DP-M2-F4: Home Hero & Dual Status Banners

## Overview
Presents the hero profile avatar, name, role titles, bio, quick-jump pills, highlight pillars, and two independently configurable status banners: `LOOKING FOR <OJT | INTERNSHIP | WORK>` and `COMMISSIONS <OPEN | LIMITED | WAITLIST>`.

## Key Files
- [`../../../src/pages/HomePage.tsx`](../../../src/pages/HomePage.tsx)
- [`../../../src/components/admin/ContactSettingsManager.tsx`](../../../src/components/admin/ContactSettingsManager.tsx)
- [`../../../supabase/migrations/20261226_availability_banner.sql`](../../../supabase/migrations/20261226_availability_banner.sql)

## Acceptance Criteria
- Each banner supports one status at a time, an independent enable/disable toggle, an optional short note, and a configurable contact hyperlink (falling back to scrolling to the Contact Footer).
- When disabled or unset, banners are hidden completely.
