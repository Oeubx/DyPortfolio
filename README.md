# DyPortfolio ⚡ (Dynamic + Portfolio)

[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](LICENSE)
[![Framework](https://img.shields.io/badge/Vite-React%20%2B%20TypeScript-000000.svg)](https://vitejs.dev/)
[![Styling](https://img.shields.io/badge/TailwindCSS-Minimalist%20B%26W-000000.svg)](https://tailwindcss.com/)
[![Backend](https://img.shields.io/badge/Backend-Supabase-3ECF8E.svg)](https://supabase.com/)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/DyPortfolio&env=VITE_ADMIN_EMAIL&envDescription=Your%20designated%20Supabase%20admin%20email%20to%20access%20the%20Admin%20Dashboard)

> **A high-performance personal portfolio and dynamic resume customization engine.**  
> Designed to let you assemble and download tailored, ATS-friendly single-page resumes on the fly, manage certificates and personal details dynamically without repository commits, and track verified download telemetry with zero hosting costs on Vercel.

---

## 🌟 Why "DyPortfolio"?

**DyPortfolio = Dynamic + Portfolio**

Static resumes and portfolios quickly become outdated and lack the flexibility required when applying for diverse engineering roles. DyPortfolio solves this:
- **Instant Customization & NLP Role Matching**: Filter experiences, projects, skills, certificates, and personal details by target role query or sectioned checklists with real-time A4 preview.
- **Multi-Template PDF & DOCX Export**: Choose from 4 professional resume designs (*Plain B&W*, *Executive Navy*, *Classic Slate*, *Modern Teal*), toggle 1-page strict (with overflow guard) or auto multi-page mode, and export vector PDF or lazy-loaded `.docx`.
- **Full Supabase Admin Portal (Email & Password Auth)**: Full CRUD and reordering for projects (with build mode, app icons, active status, install links, and demo videos), pinned experiences, education, certificates (including online verification links and file replacement), dual-track languages & tiered skills, hobbies & games, profile avatar (upload/reset), download telemetry (CSV export & clear all), and Home status banners + contact/social settings without git commits.
- **Dual Configurable Home Status Banners**: Independently toggleable `LOOKING FOR <OJT | INTERNSHIP | WORK>` and `COMMISSIONS <OPEN | LIMITED | WAITLIST>` banners with custom contact hyperlinks (hidden automatically when disabled or unset).
- **Dynamic Contact & Social Settings**: Contact emails, phone numbers, and social links are stored in Supabase (`public.contact_settings`) with generalized fallback defaults in [`./portfolio.config.ts`](./portfolio.config.ts).
- **Audited Download Telemetry**: Immediate resume download followed by an optional, non-intrusive visitor feedback modal (*"Why / Purpose of Download"*).

---

## 🚀 1-Click Deployment on Vercel

You can deploy your own copy of DyPortfolio in under 60 seconds:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/DyPortfolio&env=VITE_ADMIN_EMAIL&envDescription=Your%20designated%20Supabase%20admin%20email%20to%20access%20the%20Admin%20Dashboard)

---

## 🛠️ Quickstart & Local Development

### Prerequisites
- Node.js (v18 or v20+)
- npm or pnpm
- Git

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/your-username/DyPortfolio.git
cd DyPortfolio

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

Visit `http://localhost:5173` to explore the live dynamic portfolio.

---

## ⚙️ Customization Guide

DyPortfolio separates static branding defaults from live Supabase content:

### 1. `portfolio.config.ts` (Personal Branding & Generalized Fallbacks)
Edit your name, titles, bio, location, and fallback contact/social placeholders (used when `public.contact_settings` in Supabase has empty fields).

### 2. Supabase Admin Portal (Live Content & Contact Settings)
Manage projects, experiences, education, certificates, languages, skills, hobbies & games, profile avatar, and contact/social media links directly in the **Admin Portal** (protected by Supabase Email & Password authentication) or in the Supabase Table Editor.

---

## 🗄️ Connecting Supabase (Cloud BaaS)

DyPortfolio loads portfolio items, avatars, contact/social settings, and telemetry live from Supabase:

1. Create a free project on [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run the migration scripts **in order**:
   1. [`./supabase/migrations/20261119_initial_schema_and_rls.sql`](./supabase/migrations/20261119_initial_schema_and_rls.sql)
   2. [`./supabase/migrations/20261221_portfolio_v2_phases.sql`](./supabase/migrations/20261221_portfolio_v2_phases.sql)
   3. [`./supabase/migrations/20261225_project_links_and_demo_video.sql`](./supabase/migrations/20261225_project_links_and_demo_video.sql)
   4. [`./supabase/migrations/20261225_rls_hardening_and_rpcs.sql`](./supabase/migrations/20261225_rls_hardening_and_rpcs.sql) — replace `'your-admin-email@example.com'` in `public.is_admin()` with your designated admin email (or set `role = 'admin'` on your row in `public.profiles` after first sign-in).
   5. [`./supabase/migrations/20261226_profile_avatar_storage.sql`](./supabase/migrations/20261226_profile_avatar_storage.sql) — creates the public `avatars` storage bucket and `get_public_avatar_url()` RPC.
   6. [`./supabase/migrations/20261226_project_app_metadata.sql`](./supabase/migrations/20261226_project_app_metadata.sql) — adds project app icon, active status, and install URL columns.
   7. [`./supabase/migrations/20261226_contact_settings.sql`](./supabase/migrations/20261226_contact_settings.sql) — creates the singleton `public.contact_settings` table for emails, phone numbers, and social media links.
   8. [`./supabase/migrations/20261226_availability_banner.sql`](./supabase/migrations/20261226_availability_banner.sql) — adds dual Home status banner columns (`looking_for_*` and `commissions_*`) to `public.contact_settings`.
   9. [`./supabase/migrations/20261227_profile_titles_bio.sql`](./supabase/migrations/20261227_profile_titles_bio.sql) — adds configurable Home titles and bio fields to `public.contact_settings`.
   10. [`./supabase/migrations/20261228_about_me_settings.sql`](./supabase/migrations/20261228_about_me_settings.sql) — adds About Me / Education configuration columns and table support.
   11. [`./supabase/migrations/20261228_projects_commissions_tiers.sql`](./supabase/migrations/20261228_projects_commissions_tiers.sql) — adds project pinning and commission pricing tier settings.
   12. [`./supabase/migrations/20261229_contact_most_active.sql`](./supabase/migrations/20261229_contact_most_active.sql) — adds Instagram, TikTok, Discord, and Mostly Active contact pin fields.
   13. [`./supabase/migrations/20261229_projects_tags_and_education_meta.sql`](./supabase/migrations/20261229_projects_tags_and_education_meta.sql) — adds education icon/Maps columns, personal detail links, and tag normalization.
   14. [`./supabase/migrations/20270101_v121_projects_about_games.sql`](./supabase/migrations/20270101_v121_projects_about_games.sql) — adds project build mode (`manual`/`ai_assisted`), dynamic 2-column About Me layout toggles, and the Games category.
   15. *(Optional Starter Data)* [`./supabase/seed.sql`](./supabase/seed.sql) — seeds initial records with valid UUIDs.
3. Create your admin user in Supabase (**Authentication → Users → Add User**) with **Email & Password** matching `VITE_ADMIN_EMAIL` (and ensure **Email** provider is enabled under **Authentication → Providers → Email**).
4. Copy your project URL and public Anon key, then create a `.env.local` file (or set environment variables on Vercel):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   VITE_ADMIN_EMAIL=your-admin-email@example.com
   VITE_PORTFOLIO_URL=https://your-portfolio.vercel.app/
   # Optional: Static HTML & Open Graph overrides
   VITE_SITE_AUTHOR=
   VITE_SITE_TITLE=
   VITE_SITE_DESCRIPTION=
   # Optional: Explicit Admin Portal toggle ("true" | "false").
   # Defaults to enabled on development/main/staging and stripped on VERCEL_GIT_COMMIT_REF=production.
   VITE_ENABLE_ADMIN=
   ```
5. Click the **Admin** shield button in the website footer to access the **Admin Portal**, sign in with your Supabase admin email and password, and configure your contact details, social links, and Home status banners!

---

## 🔒 Branch Governance & Delivery Lifecycle

DyPortfolio follows a strict 4-tier promotion pipeline:

```
feature/<category>/<description>
         │
         ▼ (PR with CI checks + Vercel Preview)
   development  (Active Integration Branch)
         │
         ▼ (Promotion PR + Owner Review)
     staging    (Pre-production Verification)
         │
         ▼ (Promotion PR + Owner Review)
   production / main (Production Source -> Vercel Live Deployment)
```

- **Branch Governance**: See [`./docs/branch_governance.md`](./docs/branch_governance.md) for GitHub Ruleset setup instructions.
- **Production Promotion Gate**: See [`./docs/production_promotion_checklist.md`](./docs/production_promotion_checklist.md) for the mandatory Admin removal audit.
- **Coverage Report**: See [`./docs/portfolio_resume_coverage_report.md`](./docs/portfolio_resume_coverage_report.md) for the complete field-level audit matrix.
- **Vercel Migration Report**: See [`./docs/vercel_migration_report.md`](./docs/vercel_migration_report.md).
- **Version History**: See [`./docs/version_history.md`](./docs/version_history.md).
- **Backlogs & Commit Reference**: See [`./docs/backlogs/dp_sprint_backlogs_commit_reference.md`](./docs/backlogs/dp_sprint_backlogs_commit_reference.md).

---

## 📄 License & Open-Source Rights

DyPortfolio is licensed under the **[MIT License](LICENSE)**. You are free to fork, customize, distribute, and deploy this project for your own portfolio and resume needs.
