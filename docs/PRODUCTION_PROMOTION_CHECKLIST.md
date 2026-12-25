# Production Promotion Checklist (`staging` -> `production`)

> **Mandatory Agent Gate:** Before creating or approving any Pull Request that promotes `staging` into `production`, agents **MUST** run every check in this document. Do **not** open a `staging` -> `production` promotion PR if Admin UI, the Footer Shield button, or `AdminModal` code is present in the production build.

---

## 1. Core Policy: Staging-Only Admin & Read-Only Production

DyPortfolio separates live content management from the public live site across two Vercel deployments sharing the same Supabase database:

| Environment / Branch | Admin UI & Shield Button | Allowed Operations |
| :--- | :---: | :--- |
| **`staging`** | **Enabled** (`Staging • Admin` button + `AdminModal`) | Full authenticated Admin CRUD (Certificates, Languages, Skills, Pinned Experiences, Telemetry Viewer) + Public Read |
| **`production`** | **Removed / Stripped** (0 Shield button, 0 Admin JS in bundle) | Public Read + Public Resume PDF Download & Optional Post-Download Telemetry (`logDownload` / `updateDownloadLead`) **only** |

---

## 2. Automated Pre-PR Agent Verification Steps

Before drafting or opening a `staging` -> `production` PR, execute these checks in order:

### Step 1: Verify Compile-Time Production Lock
Inspect `vite.config.ts` and confirm that:
- `VERCEL_GIT_COMMIT_REF === 'production'` (or `VERCEL_ENV === 'production'` when not overridden on `staging`) hard-locks `__ADMIN_ENABLED__` to `false`.
- `src/App.tsx` passes `onOpenAdmin={__ADMIN_ENABLED__ ? ... : undefined}` to `<Footer />` and gates `<AdminModal />` behind `__ADMIN_ENABLED__`.
- `src/components/common/Footer.tsx` renders the Shield / `Staging • Admin` button **only** when `onOpenAdmin` is defined.
- `src/context/AuthContext.tsx` and `src/lib/supabaseClient.ts` guard admin OAuth and write methods behind `__ADMIN_ENABLED__`.

### Step 2: Run the Production Build Audit (PowerShell)
Run a simulated `production` build locally and verify that zero Admin Portal strings or Shield triggers survive into the compiled bundle:

```powershell
$env:VERCEL_GIT_COMMIT_REF = "production"
$env:VITE_ENABLE_ADMIN = ""
npm run type-check
if ($LASTEXITCODE -eq 0) { npm run build }
Select-String -Path "dist/assets/*.js" -Pattern "Admin Management Portal|Staging • Admin|Open Staging Admin Management Portal"
```

- **PASS criteria:** `npm run type-check` and `npm run build` exit `0`, and `Select-String` returns **0 matches**.
- **FAIL criteria:** Any match in `dist/assets/*.js` indicates Admin UI or the Shield trigger leaked into the `production` bundle.

### Step 3: Remediation Rule (If Admin Code / Shield Icon Is Found)
If Step 1 or Step 2 fails:
1. **Do NOT open the `staging` -> `production` promotion PR yet.**
2. Remove or properly gate the leaked Shield button, `Staging • Admin` label, `AdminModal` render/import, and admin write calls behind `__ADMIN_ENABLED__` (so `staging` retains Admin while `production` strips it cleanly without branch divergence).
3. Re-run Step 2 and confirm **0 matches** in `dist/assets/*.js`.
4. Only after the audit passes cleanly, proceed with the `staging` -> `production` PR and record the audit command and `0 matches` result under `## Tests Run` in the PR body.

---

## 3. Vercel Environment Variable Reference

| Variable | `staging` Deployment | `production` Deployment |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Your Supabase project URL | Same Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase public Anon key | Same Supabase public Anon key |
| `VITE_ADMIN_EMAIL` | Your Google Admin email | *(Not needed / unused in production)* |
| `VITE_ENABLE_ADMIN` | `true` | `false` *(also hard-locked off by `VERCEL_GIT_COMMIT_REF=production`)* |
