# DP-M5-F1: Admin OTP Portal & Core CRUD Managers

## Overview
Implements the tabbed `AdminModal` protected by 6-digit Email OTP (12-hour session) along with full CRUD + Up/Down reordering for Projects, Experiences (with pinning), Dual-Track Languages, Tiered Skills, and Profile Avatar (upload & reset).

## Key Files
- [`../../../src/components/admin/AdminModal.tsx`](../../../src/components/admin/AdminModal.tsx)
- [`../../../src/components/admin/ProjectsManager.tsx`](../../../src/components/admin/ProjectsManager.tsx)
- [`../../../src/components/admin/ExperiencesManager.tsx`](../../../src/components/admin/ExperiencesManager.tsx)
- [`../../../src/components/admin/LanguagesSkillsManager.tsx`](../../../src/components/admin/LanguagesSkillsManager.tsx)
- [`../../../src/components/admin/ProfileAvatarManager.tsx`](../../../src/components/admin/ProfileAvatarManager.tsx)

## Acceptance Criteria
- Unverified users see only the Email OTP gate; verified sessions display remaining session time and allow immediate lock/sign-out.
- All managers support Create, Edit, Delete, Visibility Toggle, and `display_order` Up/Down reordering.
