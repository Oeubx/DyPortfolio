# DP-M5-F2: Certificate Vault Manager

## Overview
Enables adding, editing, reordering, toggling visibility, attaching online verification links (`credential_url`), editing tags, and uploading/replacing certificate images or PDFs in the Supabase `certificates` bucket.

## Key Files
- [`../../../src/components/admin/CertManager.tsx`](../../../src/components/admin/CertManager.tsx)
- [`../../../src/lib/supabaseClient.ts`](../../../src/lib/supabaseClient.ts)

## Acceptance Criteria
- Admin can create and edit certificates including online verification URLs, tags, and optional replacement files.
- Deleting a certificate removes both the database row and its stored file from Supabase Storage.
