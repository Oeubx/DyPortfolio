# DyPortfolio — Vercel Deployment Migration Report

This document outlines the architectural differences, configuration updates, and workflow setup for deploying DyPortfolio on **Vercel** instead of GitHub Pages.

---

## 1. Executive Comparison

| Dimension | GitHub Pages (Legacy) | Vercel (Active Target) | Impact & Advantages |
| :--- | :--- | :--- | :--- |
| **Hosting Model** | Static subpath hosting (`<user>.github.io/DyPortfolio`) | Global Edge Network (`https://your-portfolio.vercel.app/` or custom domain) | Global CDN, edge caching, root-domain routing |
| **SPA Routing** | Requires relative base path or `404.html` redirect hack | Native single-page routing via [`../vercel.json`](../vercel.json) rewrites | Clean URLs, zero 404 reload issues |
| **Preview Environments** | None | Automatic preview URL per Pull Request | Live verification before merging into `staging` or `production` |
| **Environment Variables** | GitHub Repo Secrets at build time | Vercel Environment Variables per environment | Scoped cleanly across Development, Preview, and Production |
| **Template Friendliness** | Manual workflow setup | 1-click "Deploy with Vercel" button | Fast open-source cloning and deployment |

---

## 2. Technical Configuration

### 2.1. SPA Rewrites: [`../vercel.json`](../vercel.json)
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 2.2. Vite Configuration: [`../vite.config.ts`](../vite.config.ts)
- `base: '/'` for root-domain deployment.
- `manualChunks: { pdf: ['@react-pdf/renderer'] }` keeping the main landing bundle lightweight while loading PDF and `.docx` exporters on demand.

### 2.3. CI/CD Workflow
- **CI ([`../.github/workflows/ci.yml`](../.github/workflows/ci.yml))**: Runs Node.js 20, `npm run type-check`, `npm run lint --if-present`, and `npm run build` on pull requests to `development`, `staging`, `production`, and `main`.
- **CD (Vercel Git Integration)**: Vercel builds and deploys automatically from connected branches (`staging` for preview/admin, `production` or `main` for live public site).

### 2.4. Environment Variables Setup
Configure the following variables in **Vercel Project Settings → Environment Variables** (and locally in `.env.local`):
- `VITE_SUPABASE_URL`: Your Supabase Project URL.
- `VITE_SUPABASE_ANON_KEY`: Your Supabase Anonymous Public Key.
- `VITE_ADMIN_EMAIL`: Designated admin email for the Email OTP (12h) Admin Portal.
- `VITE_PORTFOLIO_URL`: Your live portfolio URL (e.g., `https://your-portfolio.vercel.app/`), displayed on the Dynamic Resume header.
- `VITE_TURNSTILE_SITE_KEY`: *(Optional)* Cloudflare Turnstile site key.

> **Note:** Personal contact details (emails, phone numbers), social media links, and Home status banners (`LOOKING FOR` + `COMMISSIONS`) are stored in Supabase (`public.contact_settings`) and managed via the Admin Portal → **Contacts & Status** tab (or Supabase Table Editor), with generalized defaults in [`../portfolio.config.ts`](../portfolio.config.ts).

---

## 3. Branch Governance Alignment

The 4-tier branch hierarchy in [`./branch_governance.md`](./branch_governance.md) and the mandatory production Admin gate in [`./production_promotion_checklist.md`](./production_promotion_checklist.md) apply directly to Vercel deployments:

- **`development` / `main`**: Generalized Open-Source Template track.
- **`staging`**: Pre-production verification with the Admin Management Portal active.
- **`production`**: Live read-only public deployment (Admin UI stripped before promotion).
