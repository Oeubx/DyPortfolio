# DP-M4-F3: RPC Telemetry & Anti-Bot Safeguards

## Overview
Uses security-definer Supabase RPCs (`log_resume_download`, `update_download_lead`) so public visitors can log downloads without exposing `SELECT` access on `public.download_logs`, with optional `VITE_TURNSTILE_SITE_KEY` support reserved for anti-bot protection.

## Key Files
- [`../../../supabase/migrations/20261225_rls_hardening_and_rpcs.sql`](../../../supabase/migrations/20261225_rls_hardening_and_rpcs.sql)
- [`../../../src/lib/supabaseClient.ts`](../../../src/lib/supabaseClient.ts)

## Acceptance Criteria
- Unauthenticated visitors cannot read other visitors' telemetry rows.
- Initial log insertion and follow-up lead updates operate strictly through validated RPCs.
