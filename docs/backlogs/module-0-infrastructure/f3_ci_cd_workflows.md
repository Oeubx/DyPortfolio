# DP-M0-F3: CI/CD Workflows & Vercel Deployment

## Overview
Automates type-checking, linting, and production build validation in GitHub Actions while delegating hosting and preview deployments to Vercel.

## Key Files
- [`../../../.github/workflows/ci.yml`](../../../.github/workflows/ci.yml)
- [`../../../vercel.json`](../../../vercel.json)
- [`../../vercel_migration_report.md`](../../vercel_migration_report.md)

## Acceptance Criteria
- CI runs `npm run type-check`, `npm run lint --if-present`, and `npm run build` on Node.js 20.
- Vercel SPA rewrites route all paths cleanly to `/index.html`.
