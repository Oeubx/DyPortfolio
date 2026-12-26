# DP-M3-F3: Live Scaled Preview & 4 Design Templates

## Overview
Renders a live A4 resume preview on the left column supporting 4 ATS-friendly templates (`classic-bw`, `navy-banner`, `slate-editorial`, `teal-minimal`), 3 density presets (`compact`, `standard`, `relaxed`), optional avatar display, `VITE_PORTFOLIO_URL`, and live Supabase contact links.

## Key Files
- [`../../../src/components/resume/ResumePreview.tsx`](../../../src/components/resume/ResumePreview.tsx)
- [`../../../src/pages/DynamicResumePage.tsx`](../../../src/pages/DynamicResumePage.tsx)
- [`../../../src/lib/contactSettings.ts`](../../../src/lib/contactSettings.ts)

## Acceptance Criteria
- Preview updates instantaneously as content, template, density, avatar toggle, or contact settings change.
