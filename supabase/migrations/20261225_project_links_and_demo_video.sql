-- DyPortfolio Project Links & Demo Video Migration
-- Covers:
--   - Project repository URL, live preview URL, demo video URL, and explicit tech_stack on public.resume_items
--   - Public Supabase Storage bucket 'project-demos' with public-read / admin-write RLS policies
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. EXTEND RESUME_ITEMS WITH PROJECT LINKS, DEMO VIDEO & TECH STACK
-- ============================================================================
alter table public.resume_items
  add column if not exists github_url text;

alter table public.resume_items
  add column if not exists live_url text;

alter table public.resume_items
  add column if not exists demo_video_url text;

alter table public.resume_items
  add column if not exists tech_stack text[] default '{}';

-- ============================================================================
-- 2. STORAGE BUCKET FOR PROJECT DEMO VIDEOS
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('project-demos', 'project-demos', true)
on conflict (id) do nothing;

drop policy if exists "Allow public view project demo storage" on storage.objects;
create policy "Allow public view project demo storage"
  on storage.objects for select
  using (bucket_id = 'project-demos');

-- Note: Replace 'your-admin-email@example.com' with your actual admin email address before running.
drop policy if exists "Allow admin manage project demo storage" on storage.objects;
create policy "Allow admin manage project demo storage"
  on storage.objects for all
  using (bucket_id = 'project-demos' and auth.jwt() ->> 'email' = 'your-admin-email@example.com')
  with check (bucket_id = 'project-demos' and auth.jwt() ->> 'email' = 'your-admin-email@example.com');
