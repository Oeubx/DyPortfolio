# DP-M3-F2: Sectioned Checklists & Overflow Guard

## Overview
Provides master section toggles (Skills, Experiences, Projects, Certificates, Personal Details), expandable item checklists, real-time A4 fill percentage metrics, and a 1-click Auto-Fit overflow guard in `one-page` strict mode.

## Key Files
- [`../../../src/components/resume/ResumeBuilder.tsx`](../../../src/components/resume/ResumeBuilder.tsx)
- [`../../../src/pages/DynamicResumePage.tsx`](../../../src/pages/DynamicResumePage.tsx)

## Acceptance Criteria
- Visitors can toggle entire sections or individual entries and switch between `one-page` strict and `auto` multi-page modes.
- Overflow warnings trigger accurately in `one-page` mode with 1-click Auto-Fit remediation.
