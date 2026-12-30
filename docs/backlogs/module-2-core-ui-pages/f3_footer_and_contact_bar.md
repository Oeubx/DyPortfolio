# DP-M2-F3: Bottom-Reveal Footer & Contact Bar

## Overview
Renders a bottom-reveal Footer with dynamic contact & social links (resolved from Supabase `public.contact_settings` over generalized defaults), default CV download, collapsible project overview, and Admin Portal trigger.

## Key Files
- [`../../../src/components/common/Footer.tsx`](../../../src/components/common/Footer.tsx)
- [`../../../src/lib/contactSettings.ts`](../../../src/lib/contactSettings.ts)
- [`../../../src/App.tsx`](../../../src/App.tsx)

## Acceptance Criteria
- Footer remains hidden on upper sections and auto-reveals at the bottom sentinel or via the contextual trigger pill.
- Emails, phone numbers, and social URLs reflect live Supabase `contact_settings` with generalized fallbacks.
