# DP-M0-F4: Base Frontend Scaffold & Tooling

## Overview
Initializes the Vite + React 18 + TypeScript + Tailwind CSS frontend build pipeline with code splitting for heavy client-side exporters.

## Key Files
- [`../../../package.json`](../../../package.json)
- [`../../../vite.config.ts`](../../../vite.config.ts)
- [`../../../tailwind.config.js`](../../../tailwind.config.js)
- [`../../../tsconfig.json`](../../../tsconfig.json)
- [`../../../src/vite-env.d.ts`](../../../src/vite-env.d.ts)

## Acceptance Criteria
- `npm run type-check` and `npm run build` succeed with zero errors.
- `@react-pdf/renderer` is split into an on-demand `pdf` chunk and `docx` is dynamically imported.
