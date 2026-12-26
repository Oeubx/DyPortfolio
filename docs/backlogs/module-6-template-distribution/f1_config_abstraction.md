# DP-M6-F1: Configuration Abstraction & Fallbacks

## Overview
Centralizes static branding defaults and generalized fallback contact/social placeholders in `portfolio.config.ts`, paired with minimal deployment environment variables in `.env.example`.

## Key Files
- [`../../../portfolio.config.ts`](../../../portfolio.config.ts)
- [`../../../.env.example`](../../../.env.example)
- [`../../../src/vite-env.d.ts`](../../../src/vite-env.d.ts)

## Acceptance Criteria
- `.env.example` contains only deployment/infrastructure variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_EMAIL`, `VITE_PORTFOLIO_URL`, optional `VITE_TURNSTILE_SITE_KEY`).
- `portfolio.config.ts` provides safe generalized fallbacks when Supabase `contact_settings` fields are blank.
