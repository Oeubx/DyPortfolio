# DP-M4-F2: Post-Download Feedback Modal

## Overview
Displays an optional, non-intrusive feedback modal right after download begins, allowing visitors to share their name, contact info, purpose of download, and optional IP/device consent, or skip immediately.

## Key Files
- [`../../../src/components/resume/PostDownloadModal.tsx`](../../../src/components/resume/PostDownloadModal.tsx)
- [`../../../src/App.tsx`](../../../src/App.tsx)

## Acceptance Criteria
- Clearly states that all fields are optional and supports 1-click Skip/Close.
- Submitting updates the existing download log record via `updateDownloadLead()`.
