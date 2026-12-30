# DyPortfolio — Version History & Changelog

All notable changes, milestones, and release specifications for **DyPortfolio** are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [v1.1.8] — 2026-12-30 (Generalized Open-Source Template Update)

### Added
- **Compile-Time Production Admin Gate (`__ADMIN_ENABLED__`)**: Configured in [`../vite.config.ts`](../vite.config.ts) to keep the generalized **Admin** portal active on `development`, `main`, `staging`, and local dev while automatically tree-shaking it out of `VERCEL_GIT_COMMIT_REF=production` builds (overridable via `VITE_ENABLE_ADMIN`).
- **Dual Home Status Banners & Availability Signboard**: Independently toggleable `LOOKING FOR <OJT | INTERNSHIP | WORK>` and `COMMISSIONS <OPEN | LIMITED | WAITLIST>` banners on [`../src/pages/HomePage.tsx`](../src/pages/HomePage.tsx) with commission pricing tiers, mouse-reactive signboard sway, optional notes, custom contact hyperlinks, and hide-when-unset behavior (`supabase/migrations/20261226_availability_banner.sql`, `20261228_projects_commissions_tiers.sql`).
- **Supabase Contact, Social & Profile Settings**: Singleton `public.contact_settings` table (`20261226_contact_settings.sql`, `20261227_profile_titles_bio.sql`, `20261229_contact_most_active.sql`) with Instagram, TikTok, Discord, 3-pin Mostly Active contact badges, footer tooltips + clipboard copy, and generalized fallback defaults in [`../portfolio.config.ts`](../portfolio.config.ts).
- **Full Admin Portal CRUD & Usability Suite**:
  - Supabase Email & Password Admin Portal authentication with unsaved-changes guard modal and portfolio sync pause/refresh controls.
  - Full CRUD managers for Projects (app icon, active status, install URL, demo video, pinning, tags), Experiences (up to 3 pinned), Education (with school/location split, icons, and Maps links), Certificates (edit mode, online verification URL, editable tags, file replacement), Dual-Track Languages & Tiered Skills, Hobbies & Organization Links, Profile Avatar (upload + remove/reset), and Telemetry (CSV export + clear all).
  - Up/Down `display_order` reordering across portfolio sections.
- **Upgraded Dynamic Resume Engine**:
  - Sectioned master toggles, left-preview layout, proportional A4 scaling, 1-page strict overflow guard with 1-click Auto-Fit, and auto multi-page mode.
  - 4 professional resume designs (`classic-bw`, `navy-banner`, `slate-editorial`, `teal-minimal`), optional avatar rendering, client-side NLP role matcher, lazy-loaded `.docx` exporter, and env-driven `VITE_PORTFOLIO_URL` header link.
- **UI, Footer & Navigation Redesign**:
  - Unified desktop/mobile Navbar with profile avatar, quick default CV download, and mobile drawer overlay.
  - Consolidated About Me hub (Certificates, Languages, Skills, Others), collapsible Footer with `v{__APP_VERSION__}` badge and generalized **Admin** trigger, and fixed inline favicon.

### Changed
- Generalized all template defaults in [`../portfolio.config.ts`](../portfolio.config.ts), [`../public/data/starterData.json`](../public/data/starterData.json), [`../supabase/seed.sql`](../supabase/seed.sql), [`../src/components/common/Footer.tsx`](../src/components/common/Footer.tsx), and [`../.agents/implement.config.json`](../.agents/implement.config.json) for open-source distribution.
- Standardized all documentation filenames under `docs/` to lowercase `snake_case`, aligned [`../README.md`](../README.md) with all 13 Supabase migrations and Email/Password auth, and documented `v<major>.<production_updates>.<staging_updates>` release versioning.

---

## [v1.0.0] — 2026-11-19 (Initial Open-Source Release)

> **Milestone**: Initial production-ready release of the **DyPortfolio Generalized Template** under the MIT License.

### Key Highlights
- **Dynamic Resume Customization Engine**: Role presets, interactive checklists, live scaled A4 preview, and single-page ATS-friendly PDF export via `@react-pdf/renderer` with on-demand chunk splitting.
- **Dynamic Certificate Vault & Personal Details**: Admin-managed certificates and personal details backed by Supabase PostgreSQL, Storage, and Row Level Security.
- **Immediate Download Flow & Post-Download Telemetry**: Instant browser download trigger with timestamp logging and optional visitor feedback modal.
- **Minimalist Monochrome B&W Aesthetic**: High-contrast light/dark theme engine with system preference detection and `localStorage` persistence.
- **Vercel Edge Deployment**: Native SPA routing via [`../vercel.json`](../vercel.json), CI validation via [`../.github/workflows/ci.yml`](../.github/workflows/ci.yml), and 4-tier branch governance via [`./branch_governance.md`](./branch_governance.md).
