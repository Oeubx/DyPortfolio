# Production Promotion Checklist (`staging` → `production`)

> **Mandatory Agent Gate:** Before creating or approving any Pull Request that promotes `staging` into `production`, contributors and agents **MUST** run every check in this document. Do **not** promote `staging` into `production` if Admin UI, the Footer `Staging • Admin` / Shield button, or `AdminModal` code is still exposed in the production build.

---

## 1. Core Policy: Staging-Only Admin & Read-Only Production

DyPortfolio separates live content management from the public live site across two Vercel deployments sharing the same Supabase database:

| Environment / Branch | Admin UI & Shield Button | Allowed Operations |
| :--- | :---: | :--- |
| **`staging`** | **Enabled** (`Admin` Shield button + `AdminModal`) | Full Supabase Email & Password Admin CRUD (Projects, Experiences, Education, Certificates, Languages & Skills, Hobbies & Games, Contacts & Status, Avatar, Telemetry) + Public Read |
| **`production`** | **Removed / Stripped** (`0` Shield button, `0` Admin JS in bundle) | Public Read + Public Resume PDF/DOCX Download & Optional Post-Download Telemetry (`log_resume_download` / `update_download_lead`) **only** |

---

## 2. Automated Pre-PR Verification & Removal Steps

When preparing a `staging` → `production` promotion PR:

### Step 1: Audit for Exposed Admin UI & Write Code
Inspect the diff/branch to check whether:
- [`../src/components/common/Footer.tsx`](../src/components/common/Footer.tsx) still renders the `Staging • Admin` / Shield button on `production`.
- [`../src/App.tsx`](../src/App.tsx) still imports/renders `AdminModal` or passes `onOpenAdmin` on `production`.
- [`../src/context/AuthContext.tsx`](../src/context/AuthContext.tsx) and [`../src/lib/supabaseClient.ts`](../src/lib/supabaseClient.ts) still expose admin sign-in or write operations on `production`.

### Step 2: Strip Admin Code Before Promotion
If Admin UI or the Shield button is still active for `production`:
1. **Do NOT open the `staging` → `production` PR yet.**
2. Remove or compile-time gate (`__ADMIN_ENABLED__` in `vite.config.ts`) the Footer Shield trigger, `AdminModal` render, admin sign-in handlers, and client-side admin write methods so `staging` keeps Admin while `production` strips it cleanly.
3. Keep all **public reads** (`getResumeItems`, `getLanguages`, `getSkillItems`, `getCertificates`, `getPersonalDetails`, `getContactSettings`, `getProfileAvatarUrl`) and **public download telemetry** (`logDownload`, `updateDownloadLead`) intact.

### Step 3: Run the Production Build Audit (PowerShell)
Run a production build and verify **0 matches** for Admin Portal or `Staging • Admin` strings in `dist/assets/*.js`:

```powershell
$env:VERCEL_GIT_COMMIT_REF = "production"
$env:VITE_ENABLE_ADMIN = ""
npm run type-check
if ($LASTEXITCODE -eq 0) { npm run build }
Select-String -Path "dist\assets\*.js" -Pattern "Admin Management Portal|Staging • Admin|Open Staging Admin Management Portal|Open Admin Management Portal"
```

- **PASS criteria:** `npm run type-check` and `npm run build` exit `0`, and `Select-String` returns **0 matches**.
- **FAIL criteria:** Any match in `dist\assets\*.js` means Admin UI or the Shield trigger still leaks into `production`; remediate before creating the PR.

### Step 4: Record Verification in PR Body
Once Step 3 passes with **0 matches**, proceed with the `staging` → `production` PR and record the audit command and `0 matches` result under `## Tests Run`.
