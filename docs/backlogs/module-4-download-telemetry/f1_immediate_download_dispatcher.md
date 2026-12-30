# DP-M4-F1: Immediate Download Dispatcher

## Overview
Triggers immediate browser file download (from Navbar, Hero, Footer, or Dynamic Resume Builder) without gating, while asynchronously logging the initial download event.

## Key Files
- [`../../../src/App.tsx`](../../../src/App.tsx)
- [`../../../src/components/resume/ResumeBuilder.tsx`](../../../src/components/resume/ResumeBuilder.tsx)

## Acceptance Criteria
- File download starts immediately on click even if telemetry logging fails or is unavailable.
