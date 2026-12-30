# DyPortfolio — Version History & Changelog

All notable changes, milestones, and release specifications for **DyPortfolio** are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- **Dual Home Status Banners**: Independently toggleable `LOOKING FOR <OJT | INTERNSHIP | WORK>` and `COMMISSIONS <OPEN | LIMITED | WAITLIST>` banners on [`../src/pages/HomePage.tsx`](../src/pages/HomePage.tsx) with optional notes, custom contact hyperlinks (or Contact Footer fallback), and hide-when-unset behavior (`supabase/migrations/20261226_availability_banner.sql`).
- **Supabase Contact & Social Settings**: Singleton `public.contact_settings` table (`supabase/migrations/20261226_contact_settings.sql`) with public-read / admin-write RLS, `resolvePersonalContact()` generalized fallback resolver, and Admin **Contacts & Status** manager.
- **Full Admin Portal CRUD & Usability Suite**:
  - Email OTP 12-hour Admin Portal gate replacing Google OAuth.
  - Full CRUD managers for Projects (including app icon, active status, install URL, demo video), Experiences (with up to 3 pinned items), Certificates (edit mode, online Verification URL, editable tags, file replacement), Dual-Track Languages & Tiered Skills (edit mode + tier switching), Hobbies & Personal Highlights (edit mode), Profile Avatar (upload + remove/reset), and Telemetry (CSV export + clear all).
  - Up/Down `display_order` reordering across Projects, Experiences, Certificates, Languages, Skills, and Hobbies.
- **Upgraded Dynamic Resume Engine**:
  - Sectioned master toggles, left-preview layout, 1-page strict overflow guard with 1-click Auto-Fit, and auto multi-page mode.
  - 4 professional resume designs (`classic-bw`, `navy-banner`, `slate-editorial`, `teal-minimal`), optional avatar rendering, client-side NLP role matcher, lazy-loaded `.docx` exporter, and env-driven `VITE_PORTFOLIO_URL` header link.
- **UI & Navigation Redesign**:
  - Unified 3-line hamburger Navbar with profile avatar and quick default CV download.
  - Consolidated About Me hub (Certificates, Languages, Skills, Others), bottom-reveal collapsible Footer with contextual trigger pill, and mobile responsive refinements.

### Changed
- Removed legacy local `starterData.json` offline fallbacks in favor of live Supabase queries with generalized contact/branding fallbacks in [`../portfolio.config.ts`](../portfolio.config.ts).
- Standardized all documentation filenames under `docs/` to lowercase `snake_case`, added per-feature backlog markdowns across Modules 0–6, and generalized all documentation content.

---

## [v1.0.0] — 2026-11-19 (Initial Open-Source Release)

> **Milestone**: Initial production-ready release of the **DyPortfolio Generalized Template** under the MIT License.

### Key Highlights
- **Dynamic Resume Customization Engine**: Role presets, interactive checklists, live scaled A4 preview, and single-page ATS-friendly PDF export via `@react-pdf/renderer` with on-demand chunk splitting.
- **Dynamic Certificate Vault & Personal Details**: Admin-managed certificates and personal details backed by Supabase PostgreSQL, Storage, and Row Level Security.
- **Immediate Download Flow & Post-Download Telemetry**: Instant browser download trigger with timestamp logging and optional visitor feedback modal.
- **Minimalist Monochrome B&W Aesthetic**: High-contrast light/dark theme engine with system preference detection and `localStorage` persistence.
- **Vercel Edge Deployment**: Native SPA routing via [`../vercel.json`](../vercel.json), CI validation via [`../.github/workflows/ci.yml`](../.github/workflows/ci.yml), and 4-tier branch governance via [`./branch_governance.md`](./branch_governance.md).
