# DP-M3-F4: Vector PDF & Lazy-Loaded DOCX Export

## Overview
Generates selectable, ATS-compliant vector PDFs via `@react-pdf/renderer` (code-split) and editable Word documents (`.docx`) via dynamically imported `docx`, matching the selected template, layout mode, and live contact settings.

## Key Files
- [`../../../src/components/resume/ResumePDF.tsx`](../../../src/components/resume/ResumePDF.tsx)
- [`../../../src/components/resume/resumeDocx.ts`](../../../src/components/resume/resumeDocx.ts)
- [`../../../vite.config.ts`](../../../vite.config.ts)

## Acceptance Criteria
- Both PDF and DOCX downloads trigger cleanly client-side with clickable email, portfolio URL, LinkedIn, and GitHub links.
