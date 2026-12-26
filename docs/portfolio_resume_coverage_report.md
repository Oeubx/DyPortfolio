# DyPortfolio — Portfolio & Resume Coverage Report

This document audits the field-level data coverage, structural schema, and feature completeness across both the **Public Portfolio Website** and the **Dynamic Resume Engine**.

---

## 1. Executive Coverage Summary

| Domain | Portfolio Coverage | Resume Engine Coverage | Admin Editable |
| :--- | :---: | :---: | :---: |
| **Personal Branding (Name, Titles, Bio, Location)** | 100% | 100% | Static ([`../portfolio.config.ts`](../portfolio.config.ts)) |
| **Contact Details & Social Links** | 100% | 100% | Yes (`public.contact_settings` + generalized fallbacks) |
| **Home Status Banners (`LOOKING FOR` + `COMMISSIONS`)** | 100% | N/A | Yes (`public.contact_settings`, hidden when unset/disabled) |
| **Profile Avatar** | 100% (Navbar + Hero) | 100% (Optional toggle) | Yes (`avatars` Storage bucket + Reset) |
| **Career & Experiences** | 100% (Up to 3 pinned) | 100% (Section & item toggles) | Yes (Full CRUD + Pin + Reorder) |
| **Projects Showcase** | 100% (Two-tier filter + app metadata) | 100% (Section & item toggles) | Yes (Full CRUD + App Status + Reorder) |
| **Dual-Track Languages & Tiered Skills** | 100% (Spoken + Tech, 3 tiers) | 100% (Synthesized ATS categories) | Yes (Full CRUD + Tier + Reorder) |
| **Certificates & Credentials** | 100% (Gallery + Verify link + Viewer) | 100% (Section & item toggles) | Yes (Full CRUD + File Upload/Replace + Reorder) |
| **Hobbies & Personal Highlights** | 100% (About Me → Others) | 100% (Section & item toggles) | Yes (Full CRUD + Reorder) |
| **Multi-Template PDF & DOCX Export** | N/A | 100% (4 designs, 1-page or auto) | Client-side `@react-pdf/renderer` + lazy `docx` |
| **Download Audit & Telemetry** | 100% | 100% (RPC log + Post-Download Modal) | Yes (Read, Delete, Clear All, Export CSV) |

---

## 2. Field-Level Coverage Matrix

### 2.1. Profile, Contact Details & Status Banners
| Field Name | Type | Portfolio Rendering | Resume Rendering | Source |
| :--- | :--- | :--- | :--- | :--- |
| `name`, `titles`, `bio`, `location` | `string` / `string[]` | Hero, Navbar, About, Footer | Header & Summary | [`../portfolio.config.ts`](../portfolio.config.ts) |
| `portfolioUrl` | `string` | N/A | Header clickable link | `VITE_PORTFOLIO_URL` env |
| `avatar_url` | `string` | Navbar & Home Hero | Optional avatar in header | Supabase `avatars` bucket + `get_public_avatar_url()` |
| `email_professional`, `email_personal` | `string` | Footer email links | Header professional email | `public.contact_settings` (fallback: `portfolio.config.ts`) |
| `phone_primary`, `phone_secondary` | `string` | Footer `tel:` links | N/A | `public.contact_settings` (fallback: `portfolio.config.ts`) |
| `social_linkedin`, `social_github`, `social_x`, `social_facebook` | `string` | Footer social & dev links | LinkedIn + GitHub hyperlinks | `public.contact_settings` (fallback: `portfolio.config.ts`) |
| `looking_for_*` (`enabled`, `status`, `note`, `contact_url`) | `boolean` / `text` | Home `LOOKING FOR <OJT\|INTERNSHIP\|WORK>` banner | N/A | `public.contact_settings` (hidden when disabled/unset) |
| `commissions_*` (`enabled`, `status`, `note`, `contact_url`) | `boolean` / `text` | Home `COMMISSIONS <OPEN\|LIMITED\|WAITLIST>` banner | N/A | `public.contact_settings` (hidden when disabled/unset) |

### 2.2. Experiences (`public.resume_items`, `category = 'experience'`)
| Field Name | Type | Description | Admin Support |
| :--- | :--- | :--- | :--- |
| `title`, `subtitle` (company), `location` | `text` | Role, organization, and location | Create, Edit, Delete, Reorder |
| `start_date`, `end_date`, `is_current` | `text` / `boolean` | Chronological date range | Create, Edit |
| `is_pinned` | `boolean` | Spotlights up to 3 experiences at the top | 1-click Pin/Unpin |
| `description` | `text[]` | Achievement bullet points | Create, Edit |
| `tags`, `is_active`, `display_order` | `text[]` / `boolean` / `int` | NLP role matching, visibility, ordering | Full CRUD + Toggle + Reorder |

### 2.3. Projects (`public.resume_items`, `category = 'project'`)
| Field Name | Type | Description | Admin Support |
| :--- | :--- | :--- | :--- |
| `title`, `subtitle`, `app_description` | `text` | Project title, tagline, and summary | Create, Edit, Delete, Reorder |
| `app_icon_url`, `app_status` | `text` | App icon + `active`/`inactive` badge | Create, Edit, 1-click Status Toggle |
| `project_origin`, `client_context` | `text` | `personal` vs `commissioned` two-tier filter | Create, Edit |
| `github_url`, `live_url`, `install_url`, `demo_video_url` | `text` | Action links & demo video modal | Create, Edit |
| `tech_stack`, `description`, `tags`, `is_active`, `display_order` | `text[]` / `boolean` / `int` | Stack chips, resume bullets, visibility, ordering | Full CRUD + Toggle + Reorder |

### 2.4. Dual-Track Languages (`public.languages`) & Tiered Skills (`public.skills`)
| Table | Fields | Description | Admin Support |
| :--- | :--- | :--- | :--- |
| `languages` | `track` (`spoken`\|`tech`), `name`, `tier` (`proficient`\|`sufficient`\|`introductory`), `note`, `tags`, `is_visible`, `display_order` | Dual-track spoken & tech-stack languages | Create, Edit, Tier Switch, Toggle, Delete, Reorder |
| `skills` | `name`, `category`, `tier`, `note`, `tags`, `is_visible`, `display_order` | Categorized & tiered skills synthesized for ATS resume | Create, Edit, Tier Switch, Toggle, Delete, Reorder |

### 2.5. Certificates (`public.certificates`) & Personal Details (`public.personal_details`)
| Table | Fields | Description | Admin Support |
| :--- | :--- | :--- | :--- |
| `certificates` | `title`, `issuer`, `issue_date`, `credential_url`, `file_url`, `tags`, `is_visible`, `display_order` | Credentials vault with online verification URL & file upload | Create, Edit, Replace File, Toggle, Delete, Reorder |
| `personal_details` | `category` (`hobby`\|`interest`\|`custom`), `label`, `proficiency`, `is_visible`, `display_order` | Hobbies, volunteering, and personal highlights | Create, Edit, Toggle, Delete, Reorder |

### 2.6. Dynamic Resume Engine & Telemetry
- **Templates**: 4 ATS-friendly designs (`classic-bw`, `navy-banner`, `slate-editorial`, `teal-minimal`).
- **Layout & Fit**: `one-page` strict mode (with live fill percentage, overflow guard, and 1-click Auto-Fit) or `auto` multi-page mode; 3 density levels (`compact`, `standard`, `relaxed`).
- **Filtering**: Client-side NLP role matcher ([`../src/lib/resumeMatcher.ts`](../src/lib/resumeMatcher.ts)) + sectioned master toggles & per-item checklists.
- **Exports**: Vector PDF (`@react-pdf/renderer`, code-split) and lazy-loaded `.docx` (`docx`).
- **Telemetry**: Immediate RPC logging (`log_resume_download`) + optional post-download lead update (`update_download_lead`), audited in Admin with Refresh, Delete, Clear All, and CSV Export.
