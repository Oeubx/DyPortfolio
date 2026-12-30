# DyPortfolio Sprint Backlogs — Commit Reference & Feature Catalog

This document is the canonical commit and backlog reference for **DyPortfolio** across infrastructure, Supabase backend & auth, core presentation UI, dynamic resume generation, download telemetry, admin management, and template distribution.

---

## 1. Commit Code Grammar

All commits touching DyPortfolio adhere to Conventional Commits grammar with a backlog feature code:

```text
<type>(<scope>): <concise description in past-tense> [DP-M#-F#]
```

### Valid Commit Types
`feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `perf`, `style`, `revert`.

---

## 2. Module Legend

| Module | Area | Module Overview |
| :--- | :--- | :--- |
| **M0** | Infrastructure, CI/CD & Governance | [`./module-0-infrastructure/README.md`](./module-0-infrastructure/README.md) |
| **M1** | Auth, Database Schema & Security | [`./module-1-auth-db/README.md`](./module-1-auth-db/README.md) |
| **M2** | Design System & Presentation Pages | [`./module-2-core-ui-pages/README.md`](./module-2-core-ui-pages/README.md) |
| **M3** | Dynamic Resume Engine (PDF & DOCX) | [`./module-3-resume-engine/README.md`](./module-3-resume-engine/README.md) |
| **M4** | Download Telemetry & Feedback Modal | [`./module-4-download-telemetry/README.md`](./module-4-download-telemetry/README.md) |
| **M5** | Admin Portal, Certificates & Status | [`./module-5-admin-certs/README.md`](./module-5-admin-certs/README.md) |
| **M6** | Template Generalization & Distribution | [`./module-6-template-distribution/README.md`](./module-6-template-distribution/README.md) |

---

## 3. Feature Code Index

### Module 0: Infrastructure, CI/CD & Governance (`DP-M0-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M0-F0` | Repository Foundations & Governance | [`./module-0-infrastructure/f0_repository_foundations.md`](./module-0-infrastructure/f0_repository_foundations.md) |
| `DP-M0-F1` | Canonical Backlogs & Commit Grammar | [`./module-0-infrastructure/f1_canonical_backlogs.md`](./module-0-infrastructure/f1_canonical_backlogs.md) |
| `DP-M0-F2` | Local Agent Skills & Config | [`./module-0-infrastructure/f2_agent_skills.md`](./module-0-infrastructure/f2_agent_skills.md) |
| `DP-M0-F3` | CI/CD Workflows & Vercel Deployment | [`./module-0-infrastructure/f3_ci_cd_workflows.md`](./module-0-infrastructure/f3_ci_cd_workflows.md) |
| `DP-M0-F4` | Base Frontend Scaffold & Tooling | [`./module-0-infrastructure/f4_frontend_scaffold.md`](./module-0-infrastructure/f4_frontend_scaffold.md) |
| `DP-M0-F5` | Portfolio & Resume Coverage Report | [`./module-0-infrastructure/f5_coverage_report.md`](./module-0-infrastructure/f5_coverage_report.md) |

### Module 1: Auth, Database Schema & Security (`DP-M1-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M1-F1` | PostgreSQL Schema & Migrations | [`./module-1-auth-db/f1_postgresql_schema.md`](./module-1-auth-db/f1_postgresql_schema.md) |
| `DP-M1-F2` | Row Level Security (RLS) Policies | [`./module-1-auth-db/f2_rls_policies.md`](./module-1-auth-db/f2_rls_policies.md) |
| `DP-M1-F3` | Supabase Client, Storage & RPCs | [`./module-1-auth-db/f3_supabase_client_and_storage.md`](./module-1-auth-db/f3_supabase_client_and_storage.md) |
| `DP-M1-F4` | Email OTP Admin Authentication (12h) | [`./module-1-auth-db/f4_email_otp_admin_auth.md`](./module-1-auth-db/f4_email_otp_admin_auth.md) |

### Module 2: Core Design System & Presentation Pages (`DP-M2-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M2-F1` | B&W Monochrome Design System & Theme | [`./module-2-core-ui-pages/f1_monochrome_design_system.md`](./module-2-core-ui-pages/f1_monochrome_design_system.md) |
| `DP-M2-F2` | Unified Hamburger Navbar & Layout Shell | [`./module-2-core-ui-pages/f2_navigation_shell.md`](./module-2-core-ui-pages/f2_navigation_shell.md) |
| `DP-M2-F3` | Bottom-Reveal Footer & Contact Bar | [`./module-2-core-ui-pages/f3_footer_and_contact_bar.md`](./module-2-core-ui-pages/f3_footer_and_contact_bar.md) |
| `DP-M2-F4` | Home Hero & Dual Status Banners | [`./module-2-core-ui-pages/f4_home_and_status_banners.md`](./module-2-core-ui-pages/f4_home_and_status_banners.md) |
| `DP-M2-F5` | Projects Showcase & App Metadata | [`./module-2-core-ui-pages/f5_projects_showcase.md`](./module-2-core-ui-pages/f5_projects_showcase.md) |
| `DP-M2-F6` | Experiences Timeline & Pinning | [`./module-2-core-ui-pages/f6_experiences_timeline.md`](./module-2-core-ui-pages/f6_experiences_timeline.md) |
| `DP-M2-F7` | Certificates Gallery & Viewer Modal | [`./module-2-core-ui-pages/f7_certificates_gallery.md`](./module-2-core-ui-pages/f7_certificates_gallery.md) |
| `DP-M2-F8` | Consolidated About Me Hub | [`./module-2-core-ui-pages/f8_about_me_hub.md`](./module-2-core-ui-pages/f8_about_me_hub.md) |

### Module 3: Dynamic Resume Engine (PDF & DOCX) (`DP-M3-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M3-F1` | Role Presets & Client-Side NLP Matcher | [`./module-3-resume-engine/f1_role_presets_and_nlp_matcher.md`](./module-3-resume-engine/f1_role_presets_and_nlp_matcher.md) |
| `DP-M3-F2` | Sectioned Checklists & Overflow Guard | [`./module-3-resume-engine/f2_sectioned_checklists_and_overflow_guard.md`](./module-3-resume-engine/f2_sectioned_checklists_and_overflow_guard.md) |
| `DP-M3-F3` | Live Scaled Preview & 4 Design Templates | [`./module-3-resume-engine/f3_live_preview_and_templates.md`](./module-3-resume-engine/f3_live_preview_and_templates.md) |
| `DP-M3-F4` | Vector PDF & Lazy-Loaded DOCX Export | [`./module-3-resume-engine/f4_pdf_and_docx_export.md`](./module-3-resume-engine/f4_pdf_and_docx_export.md) |

### Module 4: Download Telemetry & Post-Download Modal (`DP-M4-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M4-F1` | Immediate Download Dispatcher | [`./module-4-download-telemetry/f1_immediate_download_dispatcher.md`](./module-4-download-telemetry/f1_immediate_download_dispatcher.md) |
| `DP-M4-F2` | Post-Download Feedback Modal | [`./module-4-download-telemetry/f2_post_download_feedback_modal.md`](./module-4-download-telemetry/f2_post_download_feedback_modal.md) |
| `DP-M4-F3` | RPC Telemetry & Anti-Bot Safeguards | [`./module-4-download-telemetry/f3_rpc_telemetry_and_safeguards.md`](./module-4-download-telemetry/f3_rpc_telemetry_and_safeguards.md) |

### Module 5: Admin Portal, Certificates & Status (`DP-M5-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M5-F1` | Admin OTP Portal & Core CRUD Managers | [`./module-5-admin-certs/f1_admin_otp_portal_and_crud.md`](./module-5-admin-certs/f1_admin_otp_portal_and_crud.md) |
| `DP-M5-F2` | Certificate Vault Manager | [`./module-5-admin-certs/f2_certificate_vault_manager.md`](./module-5-admin-certs/f2_certificate_vault_manager.md) |
| `DP-M5-F3` | Personal Details, Contacts & Status Manager | [`./module-5-admin-certs/f3_personal_details_and_contact_status.md`](./module-5-admin-certs/f3_personal_details_and_contact_status.md) |
| `DP-M5-F4` | Download Analytics Dashboard | [`./module-5-admin-certs/f4_download_analytics_dashboard.md`](./module-5-admin-certs/f4_download_analytics_dashboard.md) |

### Module 6: Template Generalization & Open Distribution (`DP-M6-F#`)
| Code | Feature | Specification |
| :--- | :--- | :--- |
| `DP-M6-F1` | Configuration Abstraction & Fallbacks | [`./module-6-template-distribution/f1_config_abstraction.md`](./module-6-template-distribution/f1_config_abstraction.md) |
| `DP-M6-F2` | Database Seed & Ordered Migrations | [`./module-6-template-distribution/f2_database_seed_and_migrations.md`](./module-6-template-distribution/f2_database_seed_and_migrations.md) |
| `DP-M6-F3` | Template Documentation & Fork Guide | [`./module-6-template-distribution/f3_template_documentation.md`](./module-6-template-distribution/f3_template_documentation.md) |
