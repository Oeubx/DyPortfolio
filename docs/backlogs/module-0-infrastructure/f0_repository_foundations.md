# DP-M0-F0: Repository Foundations & Governance

## Overview
Establishes repository-level ownership, ignore rules, MIT licensing, and the 4-tier branch protection model (`development`, `main`, `staging`, `production`).

## Key Files
- [`../../../.gitignore`](../../../.gitignore)
- [`../../../.github/CODEOWNERS`](../../../.github/CODEOWNERS)
- [`../../branch_governance.md`](../../branch_governance.md)
- [`../../production_promotion_checklist.md`](../../production_promotion_checklist.md)

## Acceptance Criteria
- `.env.local` and build artifacts (`dist/`, `node_modules/`) are git-ignored.
- Protected branches require CI checks and owner review before merging.
- Production promotions enforce the mandatory Admin UI removal gate.
