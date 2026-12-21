-- DyPortfolio v2 Phases Migration
-- Covers:
--   Phase 1: Projects two-tier origin (project_origin, client_context)
--   Phase 2: Experiences pinning (is_pinned)
--   Phase 3: Dual-track tiered languages (public.languages)
--   Phase 4: Tiered technical & operational skills (public.skills)
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. EXTEND RESUME_ITEMS FOR PROJECTS ORIGIN & EXPERIENCE PINNING
-- ============================================================================
alter table public.resume_items
  add column if not exists project_origin text default 'personal'
  check (project_origin in ('commissioned', 'personal'));

alter table public.resume_items
  add column if not exists client_context text;

alter table public.resume_items
  add column if not exists is_pinned boolean default false;

-- ============================================================================
-- 2. LANGUAGES TABLE (Spoken & Written + Tech-Stack Languages)
-- ============================================================================
create table if not exists public.languages (
  id uuid primary key default gen_random_uuid(),
  track text not null check (track in ('spoken', 'tech')),
  name text not null,
  tier text not null check (tier in ('introductory', 'sufficient', 'proficient')),
  note text,
  tags text[] default '{}',
  is_visible boolean default true,
  display_order int default 0,
  created_at timestamp with time zone default now()
);

alter table public.languages enable row level security;

create policy "Allow public read visible languages"
  on public.languages for select
  using (is_visible = true);

create policy "Allow admin full access to languages"
  on public.languages for all
  using (auth.jwt() ->> 'email' = 'your-admin-email@example.com')
  with check (auth.jwt() ->> 'email' = 'your-admin-email@example.com');

-- ============================================================================
-- 3. SKILLS TABLE (Technical & Operational Skills with Tiers)
-- ============================================================================
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  tier text not null check (tier in ('introductory', 'sufficient', 'proficient')),
  note text,
  tags text[] default '{}',
  is_visible boolean default true,
  display_order int default 0,
  created_at timestamp with time zone default now()
);

alter table public.skills enable row level security;

create policy "Allow public read visible skills"
  on public.skills for select
  using (is_visible = true);

create policy "Allow admin full access to skills"
  on public.skills for all
  using (auth.jwt() ->> 'email' = 'your-admin-email@example.com')
  with check (auth.jwt() ->> 'email' = 'your-admin-email@example.com');
