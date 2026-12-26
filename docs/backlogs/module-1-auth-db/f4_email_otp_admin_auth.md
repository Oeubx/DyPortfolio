# DP-M1-F4: Email OTP Admin Authentication (12h)

## Overview
Secures the Admin Management Portal with a 6-digit Email OTP verification flow tied to `VITE_ADMIN_EMAIL` and a 12-hour client session window.

## Key Files
- [`../../../src/context/AuthContext.tsx`](../../../src/context/AuthContext.tsx)
- [`../../../src/components/admin/AdminModal.tsx`](../../../src/components/admin/AdminModal.tsx)

## Acceptance Criteria
- Only the email matching `VITE_ADMIN_EMAIL` can request and verify an OTP code.
- Verified sessions remain unlocked for 12 hours and automatically lock upon expiry or manual Sign Out.
