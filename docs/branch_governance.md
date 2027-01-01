# DyPortfolio Branch Governance & Protection Rules

This document details the branch lifecycle, gating rules, and repository configurations ensuring that the **Repository Owner** retains release authority across `main`, `development`, `staging`, and `production`.

---

## 1. Branch Hierarchy & Version Mapping

DyPortfolio separates the open-source **Generalized Template** from an owner's **Personal Production Deployment**:

```text
[Generalized Template Track]
feature/<scope>/<description>
         │
         ▼ (PR with CI checks OR Direct merge by Repository Owner)
   development  (Open-Source Generalized Template Integration Branch)
         │
         ▼ (Promotion PR when finalized as template reference)
      main      (Official Open-Source Repository Template)

[Personal Deployment Track]
personal-development / feature/<description>
         │
         ▼ (Promotion PR with owner's live configuration)
     staging    (Pre-production Verification — Admin Portal Enabled)
         │
         ▼ (Promotion PR + CI Checks + Owner Review + Admin Gate)
   production   (Live Production Deployment on Vercel — Read-Only Public)
```

1. **`development` Branch**:
   - Houses the open-source **Generalized Template** with generic defaults in [`portfolio.config.ts`](../portfolio.config.ts) and fork guides for the public.
2. **`main` Branch**:
   - The canonical public GitHub branch where developers land to fork and clone the Generalized Template.
3. **`staging` Branch**:
   - Reserved for pre-production verification with live Supabase data and the Admin Management Portal active.
4. **`production` Branch**:
   - The live production source targeting Vercel (`https://your-portfolio.vercel.app/`) with public read-only portfolio presentation and download telemetry.

---

## 2. Gating Matrix

| Branch | Outside Contributors | Repository Owner | Required Checks |
| :--- | :--- | :--- | :--- |
| **`development`** | PR Required, Direct Push **Blocked** | Direct Push / Merge **Allowed** | CI (`Build & Type Check`) |
| **`staging`** | PR Required, Direct Push **Blocked** | PR Required, Direct Push **Blocked** | CI (`Build & Type Check`) + Owner Review |
| **`production`** | PR Required, Direct Push **Blocked** | PR Required, Direct Push **Blocked** | CI (`Build & Type Check`) + Owner Review |
| **`main`** | PR Required, Direct Push **Blocked** | PR Required, Direct Push **Blocked** | CI (`Build & Type Check`) + Owner Review |

---

## 3. GitHub Configuration Instructions

### Step 1: CODEOWNERS Configuration
In [`.github/CODEOWNERS`](../.github/CODEOWNERS):
```text
* @your-github-handle # Repository Owner
```
Enforces that no PR can merge into protected branches without explicit owner sign-off.

### Step 2: GitHub Repository Ruleset
1. Open **Settings** → **Rules** → **Rulesets** in your GitHub repository.
2. Create a ruleset named **Protected Branches**:
   - **Target Branches**: `development`, `staging`, `production`, `main`.
   - **Restrict Deletions**: Checked.
   - **Require a pull request before merging**: Checked (1 required approval, dismiss stale reviews, require review from Code Owners).
   - **Require status checks to pass**: Checked (`Build & Type Check` from [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)).
   - **Restrict pushes**: Checked (optional bypass for Repository Owner on `development`; none on `staging`, `production`, and `main`).
   - **Block force pushes**: Checked.

---

## 4. Promotion Flow Checklist

> **Versioning Scheme (`v<major>.<production_releases>.<staging_releases>`):**
> - Every `development` / `personal-development` → `staging` promotion bumps the staging counter (`v1.X.Y+1`).
> - Every `staging` → `production` / `main` promotion bumps the production counter and **resets the staging counter to `0`** (`v1.X+1.0`), so the next staging promotion starts at `v1.X+1.1`.
> - Major bumps (`v2.0.0`) are explicit user-directed releases only.

1. **Feature to Development**:
   - Run local validation: `npm run type-check` and `npm run build`.
   - Record notable changes under `## [Unreleased]` in [`./version_history.md`](./version_history.md) (handled automatically by `/implement`).
   - Open PR: `feature/...` → `development` (or `personal-development`).
   - Review CI results and merge.
2. **Development to Staging**:
   - Sync all 4 version-bearing files (`package.json`, `package-lock.json`, `.agents/git-delivery.config.json`, and `docs/version_history.md`) to the target staging version (`v1.X.Y+1`) before opening the PR so `__APP_VERSION__` in the Footer matches.
   - Open promotion PR: `development` (or `personal-development`) → `staging`.
   - Confirm CI passes, approve, and merge.
3. **Template Release (`development` → `main`)**:
   - Retains the generalized **Admin** button & `AdminModal` (`__ADMIN_ENABLED__` defaults to `true` on `development` and `main`) so open-source forkers get full Admin Portal functionality out of the box.
   - Open release PR: `development` → `main` using title `release(v<major>.<production_releases>.<staging_releases>): promote generalized open-source template from development to main [DP-M6-F3]`, approve, and merge.
4. **Personal Live Release (`staging` → `production`)**:
   - Run the mandatory Admin/Shield check & removal gate in [`./production_promotion_checklist.md`](./production_promotion_checklist.md) before opening the PR (`0` Admin/Shield matches in `dist/assets/*.js` when `VERCEL_GIT_COMMIT_REF=production`).
   - Sync all 4 version-bearing files (`package.json`, `package-lock.json`, `.agents/git-delivery.config.json`, and `docs/version_history.md`) to the target production version (`v1.X+1.0`) so the live production Footer displays the exact promoted version.
   - Open promotion PR: `staging` → `production`, approve, and merge.
