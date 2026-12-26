# DP-M3-F1: Role Presets & Client-Side NLP Matcher

## Overview
Defaults the builder to include all active items (`Basic Default`) while allowing visitors to enter any target job role or click quick role chips to auto-match relevant experiences, projects, skills, and certificates client-side.

## Key Files
- [`../../../src/lib/resumeMatcher.ts`](../../../src/lib/resumeMatcher.ts)
- [`../../../src/components/resume/ResumeBuilder.tsx`](../../../src/components/resume/ResumeBuilder.tsx)
- [`../../../portfolio.config.ts`](../../../portfolio.config.ts)

## Acceptance Criteria
- Entering a role query scores and selects relevant portfolio items without external API calls.
- Resetting restores all active items cleanly.
