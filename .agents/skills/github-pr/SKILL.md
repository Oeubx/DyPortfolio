---
name: github-pr
description: Create branches, direct pushes, evidence-based feature PRs, and cloud-ref release promotion PRs (development -> staging -> main/master) with locked PR body contracts and PowerShell/UTF-8 safety. Use when opening pull requests, drafting PR bodies, or promoting releases.
---

# `github-pr`

Manage branching, direct pushes (on explicit request), evidence-based feature PRs, and cloud-ref release promotions with locked PR body contracts and cross-platform UTF-8 safety.

---

## Phase 0: Stateful Pre-Flight Configuration

Before creating branches or opening PRs, resolve configuration in two tiers:
1. **Workspace Override (Highest Priority):** `<project-root>/.agents/git-delivery.config.json`
2. **Installed Skill Fallback:** `<git-delivery-root>/config/git-delivery.default.json`

### First-Run / Reset Check (`last_updated == "DEFAULT"`)
If `last_updated` is `"DEFAULT"` (or the user explicitly asks to edit/reset config):
1. Derive a suggested 3–4 character uppercase consonant-compressed abbreviation from the repository folder name (e.g., `TRACE_Backend` -> `TRC`).
2. **PAUSE** and prompt the user to confirm:
   - **Repository Abbreviation** (`<SUGGESTED_ABBR>` or custom 2–5 letter code)
   - **Unified PR Prefix** (`None` by default)
   - **Commit Subject Tense** (`imperative` default, or `past-tense`)
   - **Branching Model** (`[1] gitflow-3tier` default, or `[2] simple-main`)
3. Save confirmed preferences to `<project-root>/.agents/git-delivery.config.json` with `last_updated` stamped as `YYYY-MM-DD HH:mm:ss ±HH:mm`.

### Subsequent Runs (`last_updated != "DEFAULT"`)
Do not block. Print a compact 1-line status banner and proceed:
> `git-delivery active | Abbr: <ABBR> | Tense: <tense> | Flow: <flow> | Last updated: <timestamp>`

---

## Allowed Delivery Flows

1. **Feature Work -> `development`** *(or `main`/`master` when `branching_model.selected == "simple-main"`)*:
   - Branch pattern: `<type>/<scope>/<descriptive-kebab-feature>` (prohibit generic slugs like `update`, `sync`, `fix`, `changes`).
   - Supports: branch-only, direct push (explicit user request only), PR from current branch, or branch + PR.
2. **Promotion: `personal-development` / `development` -> `staging`** *(when `gitflow-3tier`)*:
   - Use cloud remote refs (`<remote>/staging..<remote>/personal-development` or `<remote>/staging..<remote>/development`); never create a feature branch.
   - Check for existing open PRs first (idempotency) before creating a new one.
   - Apply the **Release Promotion Versioning** rule below to the PR title (`v1.0.0` initial; `v<major>.<production_updates>.<staging_updates+1>` on every subsequent promotion into `staging`).
3. **Release: `staging` -> `production` / `main` / `master`** *(when `gitflow-3tier`)*:
   - Prefer `production` when promoting personal live releases (per `docs/branch_governance.md`), or `main` / `master` for template releases.
   - Verify `<remote>/<base>..<remote>/staging` is non-empty and check for existing open PRs first.
   - Apply the **Release Promotion Versioning** rule below to the PR title (`v<major>.<production_updates+1>.<staging_updates>` on every promotion into `production`, preserving `<staging_updates>`).
   - **Mandatory Production Admin Gate:** Before opening any `staging` -> `production` PR, read and execute [`docs/production_promotion_checklist.md`](../../../docs/production_promotion_checklist.md) to verify the Footer Shield / `Staging • Admin` UI and `AdminModal` bundle are completely stripped from the production build (remediating any leak before opening the PR).

---

## Release Promotion Versioning

All promotion PR titles (`personal-development` / `development` -> `staging`, `staging` -> `production`, and `development` -> `main` / `master`) MUST include a version tag formatted as `v<major>.<production_updates>.<staging_updates>`:

- **Staging / Production Promotion Title Format:** `chore(release): v<major>.<production_updates>.<staging_updates> — <concise promotion summary>`
  - Example (initial staging): `chore(release): v1.0.0 — promoted personal-development to staging`
  - Example (subsequent staging): `chore(release): v1.0.7 — promoted personal-development to staging`
  - Example (production release): `chore(release): v1.1.7 — promoted staging to production`
- **Generalized Template Release (`development` -> `main`) Title Format:** `release(v<major>.<production_updates>.<staging_updates>): promote generalized open-source template from development to main [DP-M6-F3]`
  - Example: `release(v1.1.8): promote generalized open-source template from development to main [DP-M6-F3]`
- **Increment Rules (`1.<production_updates>.<staging_updates>`):**
  1. **Initial Staging Promotion:** Starts at `v1.0.0`.
  2. **`personal-development` (or `development`) -> `staging`:** Bump `<staging_updates>` (`v<major>.<production_updates>.<staging_updates+1>`, i.e., `v1.n.+n`).
  3. **`staging` -> `production`:** Bump `<production_updates>` and **preserve `<staging_updates>`** (`v<major>.<production_updates+1>.<staging_updates>`, e.g., `v1.0.7` -> `v1.1.7`).
  4. **Major Version Bump (`v<major+1>.0.0`, e.g., `v1.1.7` -> `v2.0.0`):** **User-directed only.** Never auto-bump the major version; wait for the user to explicitly indicate a major bump.
- **State Tracking:** Read the latest version from `.agents/git-delivery.config.json` (`release_versioning.current_version`) and/or the latest merged promotion PR title, and update `release_versioning.current_version` whenever a promotion version is finalized.

---

## Preflight & Transport Rules

- **GitHub Transport Priority:** Prefer GitHub MCP / plugin tools when available; fall back to `gh` CLI (checking `C:\Program Files\GitHub CLI\gh.exe` on Windows if not on `PATH`).
- **Dynamic Remote & Repo Coordinates:** Never assume `origin`. Detect the active remote dynamically and resolve `<owner>/<repo>` via `gh repo view --json nameWithOwner --jq .nameWithOwner`.
- **PowerShell Safety:**
  - Always use `${owner}:development` (never `$owner:development`).
  - **Never** pass PR bodies via PowerShell double-quoted strings (`--body "$var"` corrupts backticks). Always write the PR file via `scripts/generate_pr_body.py` (UTF-8 without BOM) and pass `--body-file`.

---

## Evidence-Based PR Drafting & Locked Body Contract

1. Inspect `git diff --name-status <base>..<head>`, `git diff --stat <base>..<head>`, `git log --reverse --oneline <base>..<head>`, and actual file hunks before writing.
2. **Strict Verb Calibration:** Only say `"added"`/`"created"` for `A` (new) files or genuinely new capabilities; use `"updated"`, `"reworked"`, `"wired"`, `"renamed"`, or `"removed"` for `M`/`R`/`D` files.
3. Persist every PR draft to `.artifacts/tmp/pull-request/<repo-name>/YYYY_MM_DD_HHMMSS.md` (and `-body.md`) using `scripts/generate_pr_body.py` and `templates/pr-body.md` verbatim:
   - `## Overview` (2–3 sentences grounded in the diff)
   - `## Notable Changes` (3–15 evidence-backed bullets)
   - `## Related Backlogs` (`<ABBR>-M#-F#` or configured `unified_pr_prefix` + label)
   - `## Commits` (verbatim `git log --reverse --oneline <base>..<head>`)
   - `## Tests Run` (concrete commands/checks, or `- No automated tests were run for this release PR.`)
   - `## Notes For Reviewers` *(optional — omit section entirely if none)*
