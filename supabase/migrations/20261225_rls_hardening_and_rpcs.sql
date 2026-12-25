-- DyPortfolio RLS Hardening, Profiles Sync & Secure Telemetry RPCs Migration
-- Run AFTER:
--   1. 20261119_initial_schema_and_rls.sql
--   2. 20261221_portfolio_v2_phases.sql
--   3. 20261225_project_links_and_demo_video.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. CENTRALIZED ADMIN HELPER (SINGLE PLACE TO CONFIGURE ADMIN EMAIL)
-- ============================================================================
-- Replace 'your-admin-email@example.com' below with your Google account email,
-- OR leave it and set role = 'admin' on your row in public.profiles after first sign-in.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = lower('your-admin-email@example.com')
    or exists (
      select 1
      from public.profiles
      where id = auth.uid()
        and lower(coalesce(role, '')) = 'admin'
    );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================================
-- 2. AUTO-POPULATE PUBLIC.PROFILES ON AUTH SIGN-UP
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- 3. IDEMPOTENT RLS POLICY HARDENING ACROSS ALL TABLES & STORAGE BUCKETS
-- ============================================================================

-- PROFILES
drop policy if exists "Allow users to view own profile" on public.profiles;
create policy "Allow users to view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Allow users to update own profile" on public.profiles;
create policy "Allow users to update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    (auth.uid() = id and lower(coalesce(role, 'visitor')) = 'visitor')
    or public.is_admin()
  );

-- RESUME ITEMS
drop policy if exists "Allow public read active resume items" on public.resume_items;
create policy "Allow public read active resume items"
  on public.resume_items for select
  using (is_active = true);

drop policy if exists "Allow admin full access to resume items" on public.resume_items;
create policy "Allow admin full access to resume items"
  on public.resume_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- CERTIFICATES
drop policy if exists "Allow public read visible certificates" on public.certificates;
create policy "Allow public read visible certificates"
  on public.certificates for select
  using (is_visible = true);

drop policy if exists "Allow admin full access to certificates" on public.certificates;
create policy "Allow admin full access to certificates"
  on public.certificates for all
  using (public.is_admin())
  with check (public.is_admin());

-- PERSONAL DETAILS
drop policy if exists "Allow public read visible personal details" on public.personal_details;
create policy "Allow public read visible personal details"
  on public.personal_details for select
  using (is_visible = true);

drop policy if exists "Allow admin full access to personal details" on public.personal_details;
create policy "Allow admin full access to personal details"
  on public.personal_details for all
  using (public.is_admin())
  with check (public.is_admin());

-- LANGUAGES
drop policy if exists "Allow public read visible languages" on public.languages;
create policy "Allow public read visible languages"
  on public.languages for select
  using (is_visible = true);

drop policy if exists "Allow admin full access to languages" on public.languages;
create policy "Allow admin full access to languages"
  on public.languages for all
  using (public.is_admin())
  with check (public.is_admin());

-- SKILLS
drop policy if exists "Allow public read visible skills" on public.skills;
create policy "Allow public read visible skills"
  on public.skills for select
  using (is_visible = true);

drop policy if exists "Allow admin full access to skills" on public.skills;
create policy "Allow admin full access to skills"
  on public.skills for all
  using (public.is_admin())
  with check (public.is_admin());

-- DOWNLOAD LOGS (Remove wide-open public UPDATE policy; use scoped RPCs below)
drop policy if exists "Allow public insert to download logs" on public.download_logs;
drop policy if exists "Allow public update to recently inserted download log" on public.download_logs;
drop policy if exists "Allow admin read download logs" on public.download_logs;
drop policy if exists "Allow admin delete download logs" on public.download_logs;

create policy "Allow public insert to download logs"
  on public.download_logs for insert
  with check (true);

create policy "Allow admin read download logs"
  on public.download_logs for select
  using (public.is_admin());

create policy "Allow admin delete download logs"
  on public.download_logs for delete
  using (public.is_admin());

-- STORAGE BUCKETS: CERTIFICATES & PROJECT-DEMOS
drop policy if exists "Allow public view certificate storage" on storage.objects;
create policy "Allow public view certificate storage"
  on storage.objects for select
  using (bucket_id = 'certificates');

drop policy if exists "Allow admin manage certificate storage" on storage.objects;
create policy "Allow admin manage certificate storage"
  on storage.objects for all
  using (bucket_id = 'certificates' and public.is_admin())
  with check (bucket_id = 'certificates' and public.is_admin());

drop policy if exists "Allow public view project demo storage" on storage.objects;
create policy "Allow public view project demo storage"
  on storage.objects for select
  using (bucket_id = 'project-demos');

drop policy if exists "Allow admin manage project demo storage" on storage.objects;
create policy "Allow admin manage project demo storage"
  on storage.objects for all
  using (bucket_id = 'project-demos' and public.is_admin())
  with check (bucket_id = 'project-demos' and public.is_admin());

-- ============================================================================
-- 4. SECURE DOWNLOAD TELEMETRY RPCS (NO PUBLIC SELECT OR OPEN UPDATE NEEDED)
-- ============================================================================
create or replace function public.log_resume_download(
  p_preset_name text default 'Custom',
  p_selected_item_count int default 0,
  p_consent_logged_ip boolean default false,
  p_user_agent text default null,
  p_auth_provider text default 'anonymous'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.download_logs (
    preset_name,
    selected_item_count,
    consent_logged_ip,
    user_agent,
    auth_provider
  )
  values (
    coalesce(nullif(trim(p_preset_name), ''), 'Custom'),
    greatest(coalesce(p_selected_item_count, 0), 0),
    coalesce(p_consent_logged_ip, false),
    case when coalesce(p_consent_logged_ip, false) then p_user_agent else null end,
    coalesce(nullif(trim(p_auth_provider), ''), 'anonymous')
  )
  returning id into v_id;

  return v_id;
end;
$$;

create or replace function public.update_download_lead(
  p_log_id uuid,
  p_user_name text default null,
  p_user_email text default null,
  p_download_reason text default null,
  p_consent_logged_ip boolean default false,
  p_user_agent text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.download_logs
  set
    user_name = nullif(trim(coalesce(p_user_name, '')), ''),
    user_email = nullif(trim(coalesce(p_user_email, '')), ''),
    download_reason = nullif(trim(coalesce(p_download_reason, '')), ''),
    consent_logged_ip = coalesce(p_consent_logged_ip, false),
    user_agent = case when coalesce(p_consent_logged_ip, false) then p_user_agent else null end
  where id = p_log_id
    and downloaded_at >= now() - interval '30 minutes';

  return found;
end;
$$;

grant execute on function public.log_resume_download(text, int, boolean, text, text) to anon, authenticated;
grant execute on function public.update_download_lead(uuid, text, text, text, boolean, text) to anon, authenticated;

-- ============================================================================
-- 5. STORAGE BUCKET SIZE & MIME CONSTRAINTS + INDEXES
-- ============================================================================
update storage.buckets
set
  file_size_limit = 5242880,
  allowed_mime_types = array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'application/pdf'
  ]
where id = 'certificates';

update storage.buckets
set
  file_size_limit = 52428800,
  allowed_mime_types = array[
    'video/mp4',
    'video/webm',
    'video/ogg'
  ]
where id = 'project-demos';

create index if not exists idx_resume_items_cat_active_order
  on public.resume_items (category, is_active, display_order);

create index if not exists idx_download_logs_downloaded_at
  on public.download_logs (downloaded_at desc);
