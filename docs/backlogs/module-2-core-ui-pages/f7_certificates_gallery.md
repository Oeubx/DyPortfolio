# DP-M2-F7: Certificates Gallery & Viewer Modal

## Overview
Displays visible credentials embedded inside the About Me hub with issuer metadata, external online verification links (`credential_url`), and an interactive image/PDF preview modal.

## Key Files
- [`../../../src/pages/CertificatesPage.tsx`](../../../src/pages/CertificatesPage.tsx)
- [`../../../src/components/admin/CertManager.tsx`](../../../src/components/admin/CertManager.tsx)

## Acceptance Criteria
- Only certificates with `is_visible = true` render publicly, with working verification links and file preview modal.
