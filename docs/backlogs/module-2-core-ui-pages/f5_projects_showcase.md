# DP-M2-F5: Projects Showcase & App Metadata

## Overview
Displays active projects with two-tier origin filtering (`personal` vs `commissioned`), tag filters, app icons, active/inactive status badges, install URLs, live/repo links, and demo video previews.

## Key Files
- [`../../../src/pages/ProjectsPage.tsx`](../../../src/pages/ProjectsPage.tsx)
- [`../../../src/components/admin/ProjectsManager.tsx`](../../../src/components/admin/ProjectsManager.tsx)
- [`../../../supabase/migrations/20261225_project_links_and_demo_video.sql`](../../../supabase/migrations/20261225_project_links_and_demo_video.sql)
- [`../../../supabase/migrations/20261226_project_app_metadata.sql`](../../../supabase/migrations/20261226_project_app_metadata.sql)

## Acceptance Criteria
- Visitors can filter projects by origin and tags, inspect tech stacks, launch live/install/repo URLs, and watch demo videos.
