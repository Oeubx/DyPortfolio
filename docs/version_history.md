# DyPortfolio — Version History & Changelog

All notable changes, milestones, and release specifications for **DyPortfolio** are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), using `v<major>.<production_releases>.<staging_releases>`:

- **`personal-development` / `development` → `staging`**: increments the staging counter (`v1.X.Y+1`).
- **`staging` → `production` / `main`**: increments the production counter and **resets the staging counter to `0`** (`v1.X+1.0`).
- **Major bump (`v2.0.0`)**: explicit user-directed releases only.

---

## [v1.1.8] — 2026-12-30 (Generalized Open-Source Template Update)

---

## [v1.2.1] — 2027-01-01 (Staging & Generalized Template Release)

### Added
- **Resume Projects Grid & Metadata Fallback**: Added `description`/`subtitle`, `tags`, and `role` fallbacks for projects without bullets or tech stacks, plus a Style tab **Projects Layout** selector (`2-Col`, `Hybrid`, `1-Col`) and **Skills & Education** side-by-side row toggle (both enabled by default on the Dynamic Resume Builder and Quick Default CV exports) across [`../src/components/resume/ResumePreview.tsx`](../src/components/resume/ResumePreview.tsx), [`../src/components/resume/ResumePDF.tsx`](../src/components/resume/ResumePDF.tsx), [`../src/components/resume/resumeDocx.ts`](../src/components/resume/resumeDocx.ts), [`../src/components/resume/ResumeBuilder.tsx`](../src/components/resume/ResumeBuilder.tsx), [`../src/pages/DynamicResumePage.tsx`](../src/pages/DynamicResumePage.tsx), and [`../src/App.tsx`](../src/App.tsx).
- **Projects Build Mode (`Manual` / `AI-Assisted`)**: Added `build_mode` column (`supabase/migrations/20270101_v121_projects_about_games.sql`), Admin selector in [`../src/components/admin/ProjectsManager.tsx`](../src/components/admin/ProjectsManager.tsx), and Build Mode filter + card badges in [`../src/pages/ProjectsPage.tsx`](../src/pages/ProjectsPage.tsx).
- **Dynamic CV Header Titles Picker**: Added selectable **Header Titles** checklist in [`../src/components/resume/ResumeBuilder.tsx`](../src/components/resume/ResumeBuilder.tsx) wired through `ResumeDataPayload` to [`../src/components/resume/ResumePreview.tsx`](../src/components/resume/ResumePreview.tsx), [`../src/components/resume/ResumePDF.tsx`](../src/components/resume/ResumePDF.tsx), and [`../src/components/resume/resumeDocx.ts`](../src/components/resume/resumeDocx.ts) so users can choose which portfolio titles appear on each generated CV.
- **Dynamic 2-Column About Me Grid & Compact Display Toggles**: Added configurable 2-column paired subsection layout (defaulting to **Skills** left + **Education** right, selectable across Skills, Education, Languages, Certificates, Hobbies & Games, and Others) plus space-saving toggles to show/hide Skill notes, Education address/map links, and Education notes/bullets in [`../src/components/admin/ContactSettingsManager.tsx`](../src/components/admin/ContactSettingsManager.tsx) and [`../src/pages/AboutPage.tsx`](../src/pages/AboutPage.tsx).
- **Games Category & 2-Column Hobbies Grid**: Extended `public.personal_details` with the `'game'` category (`game_rank`, `game_id`, `description`) in [`../src/components/admin/PersonalDetailsManager.tsx`](../src/components/admin/PersonalDetailsManager.tsx) and rendered Hobbies & Games in a compact 2-column grid with 1-click Copy Game ID in [`../src/pages/AboutPage.tsx`](../src/pages/AboutPage.tsx).

### Changed
- Generalized all open-source template defaults for `development` / `main` across [`../index.html`](../index.html), [`../vite.config.ts`](../vite.config.ts), [`../public/og-image.png`](../public/og-image.png), [`../src/components/common/Footer.tsx`](../src/components/common/Footer.tsx), [`../portfolio.config.ts`](../portfolio.config.ts), [`../public/data/starterData.json`](../public/data/starterData.json), [`../supabase/seed.sql`](../supabase/seed.sql), [`.agents/implement.config.json`](../.agents/implement.config.json), and [`../README.md`](../README.md).
- Adopted the staging-reset release policy (`production_preserve_patch: false`) in [`.agents/git-delivery.config.json`](../.agents/git-delivery.config.json) and [`.agents/skills/github-pr/SKILL.md`](../.agents/skills/github-pr/SKILL.md), requiring all 4 version-bearing files (`package.json`, `package-lock.json`, `.agents/git-delivery.config.json`, `docs/version_history.md`) to sync before promotion PRs.
- Wired automatic `docs/version_history.md` (`## [Unreleased]`) maintenance into `/implement` ([`.agents/skills/implement/SKILL.md`](../.agents/skills/implement/SKILL.md)) and added an always-on workspace reminder rule at [`.agents/rules/version-control.md`](../.agents/rules/version-control.md).
- Synced `package.json`, `package-lock.json`, `.agents/git-delivery.config.json`, and `docs/version_history.md` to `v1.2.1` (verified adaptive `new Date().getFullYear()` copyright year in [`../src/components/common/Footer.tsx`](../src/components/common/Footer.tsx)).

---

## [v1.2.0] — 2026-12-30 (Production Release #2)

> **Note:** Originally promoted under legacy PR title `v1.2.9` (from staging `v1.1.9`) prior to adopting the staging-reset policy on production releases. Reconciled to **`v1.2.0`** so the next staging promotion starts at `v1.2.1`.

### Added
- **Personal SEO & OpenGraph Metadata**: Replaced generic DyPortfolio metadata with personal portfolio meta tags and OG card injection via [`../vite.config.ts`](../vite.config.ts) and [`../index.html`](../index.html).
- **Empty-CV Export Guard & Resume Education Section**: Added guard preventing empty PDF/DOCX exports, integrated the Education section into the Dynamic Resume Engine, and wired a dynamic profile avatar favicon.

---

## [v1.1.0] — 2026-12-30 (Production Release #1)

> **Note:** Originally promoted under legacy PR titles `v1.1.7` / `v1.1.8` across staging promotions `v1.0.0`–`v1.0.8` prior to adopting the staging-reset policy.

### Added
- **Compile-Time Production Admin Gate (`__ADMIN_ENABLED__`)**: Configured in [`../vite.config.ts`](../vite.config.ts) to keep the Admin Portal active on `staging` and local dev while automatically tree-shaking `AdminModal`, Footer Shield trigger, and client-side admin writes out of `VERCEL_GIT_COMMIT_REF=production` builds, enforced by [`./production_promotion_checklist.md`](./production_promotion_checklist.md).
- **Dual Home Status Banners & Availability Signboard**: Independently toggleable `LOOKING FOR <OJT | INTERNSHIP | WORK>` and `COMMISSIONS <OPEN | LIMITED | WAITLIST>` banners on [`../src/pages/HomePage.tsx`](../src/pages/HomePage.tsx) with commission pricing tiers, mouse-reactive signboard sway, optional notes, custom contact hyperlinks, and hide-when-unset behavior (`supabase/migrations/20261226_availability_banner.sql`, `20261228_projects_commissions_tiers.sql`).
- **Supabase Contact, Social & Profile Settings**: Singleton `public.contact_settings` table (`20261226_contact_settings.sql`, `20261227_profile_titles_bio.sql`, `20261229_contact_most_active.sql`) with Instagram, TikTok, Discord, 3-pin **Mostly Active** contact badges, footer tooltips, clipboard copy, and generalized fallbacks in [`../portfolio.config.ts`](../portfolio.config.ts).
- **Full Admin Portal CRUD & Usability Suite**:
  - Supabase Email & Password Admin Portal authentication with unsaved-changes guard modal and portfolio sync pause/refresh controls.
  - Full CRUD managers for Projects (app icon, active status, install URL, demo video, pinning, tags), Experiences (up to 3 pinned), Education (school/location split, icons, Google Maps links), Certificates (edit mode, online verification URL, editable tags, file replacement), Dual-Track Languages & Tiered Skills, Hobbies & Organization Links, Profile Avatar (upload + remove/reset), and Telemetry (CSV export + clear all).
  - Up/Down `display_order` reordering across portfolio sections.
- **Upgraded Dynamic Resume Engine**:
  - Sectioned master toggles, left-preview layout, proportional A4 scaling, 1-page strict overflow guard with 1-click Auto-Fit, and auto multi-page mode.
  - 4 professional resume designs (`classic-bw`, `navy-banner`, `slate-editorial`, `teal-minimal`), optional avatar rendering, client-side NLP role matcher, lazy-loaded `.docx` exporter, and env-driven `VITE_PORTFOLIO_URL` header link.
- **UI, Footer & Navigation Redesign**:
  - Unified desktop/mobile Navbar with profile avatar, quick default CV download, mobile drawer overlay, and quick-jump links.
  - Consolidated About Me hub (Certificates, Languages, Skills, Others), collapsible Footer with `v{__APP_VERSION__}` badge, collapsible project/language/skill filters, and responsive UI audit fixes.

### Changed
- Removed legacy local `starterData.json` offline fallbacks on the personal deployment track in favor of live Supabase queries with generalized fallbacks in [`../portfolio.config.ts`](../portfolio.config.ts).
- Standardized all documentation filenames under `docs/` to lowercase `snake_case`, added per-feature backlog markdowns across Modules 0–6, and replaced broken favicon assets.

---

## [v1.0.0] — 2026-11-19 (Initial Open-Source Release)

> **Milestone**: Initial production-ready release of the **DyPortfolio Generalized Template** under the MIT License.

### Key Highlights
- **Dynamic Resume Customization Engine**: Role presets, interactive checklists, live scaled A4 preview, and single-page ATS-friendly PDF export via `@react-pdf/renderer` with on-demand chunk splitting.
- **Dynamic Certificate Vault & Personal Details**: Admin-managed certificates and personal details backed by Supabase PostgreSQL, Storage, and Row Level Security.
- **Immediate Download Flow & Post-Download Telemetry**: Instant browser download trigger with timestamp logging and optional visitor feedback modal.
- **Minimalist Monochrome B&W Aesthetic**: High-contrast light/dark theme engine with system preference detection and `localStorage` persistence.
- **Vercel Edge Deployment**: Native SPA routing via [`../vercel.json`](../vercel.json), CI validation via [`../.github/workflows/ci.yml`](../.github/workflows/ci.yml), and 4-tier branch governance via [`./branch_governance.md`](./branch_governance.md).
