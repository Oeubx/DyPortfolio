---
trigger: always_on
description: Always-on reminder for DyPortfolio version control, changelog updates, and release version syncing whenever code or config changes are made.
---

# Version Control & Release Reminder

Whenever you make code, schema, config, or notable documentation changes in this repository (whether via `/implement` or direct ad-hoc edits):

1. **Changelog Reminder (`docs/version_history.md`)**:
   - During `/implement`, automatically log notable changes under `## [Unreleased]` in `docs/version_history.md` using the appropriate Keep a Changelog subheading (`### Added`, `### Changed`, `### Fixed`, `### Removed`).
   - During ad-hoc edits outside `/implement`, check whether `docs/version_history.md` (`## [Unreleased]`) was updated and include a concise 1–2 line **Version Control Reminder** at the end of your reply asking if the user wants it logged.
2. **Versioning Scheme (`v<major>.<production_releases>.<staging_releases>`)**:
   - `personal-development` / `development` → `staging`: bump patch (`v1.X.Y+1`, e.g., `v1.2.0` → `v1.2.1`).
   - `staging` → `production` / `main`: bump minor and **reset patch to `0`** (`v1.X+1.0`, e.g., `v1.2.3` → `v1.3.0`).
   - Major bump (`v2.0.0`): explicit user request only.
3. **Pre-Promotion Version Sync Reminder**:
   - Whenever preparing or discussing a promotion to `staging` or `production`, remind the user that all 4 version-bearing files must be synced to the target version before merging so the live Footer (`__APP_VERSION__`) stays accurate:
     - `package.json` (`version`)
     - `package-lock.json` (`version` and `packages[""].version`)
     - `.agents/git-delivery.config.json` (`release_versioning.current_version`)
     - `docs/version_history.md` (cut `## [Unreleased]` into `## [vX.Y.Z] — YYYY-MM-DD`)
   - For `staging` → `production`, also remind about the mandatory Admin Gate in `docs/production_promotion_checklist.md`.
4. **Keep It Non-Noisy**:
   - Only show the reminder when files were modified, commits/PRs are being prepared, or the user asks about releases. Skip it on pure Q&A or read-only turns.
