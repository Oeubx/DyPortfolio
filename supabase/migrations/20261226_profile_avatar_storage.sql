-- DyPortfolio Profile Avatar Storage & Public Lookup RPC
-- Run AFTER:
--   1. 20261119_initial_schema_and_rls.sql
--   2. 20261221_portfolio_v2_phases.sql
--   3. 20261225_project_links_and_demo_video.sql
--   4. 20261225_rls_hardening_and_rpcs.sql
-- Target: Supabase PostgreSQL (Idempotent Migration)

-- ============================================================================
-- 1. PUBLIC STORAGE BUCKET FOR PROFILE AVATARS
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

update storage.buckets
set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array[
    'image/png',
    'image/jpeg',
    'image/webp'
  ]
where id = 'avatars';

drop policy if exists "Allow public view avatar storage" on storage.objects;
create policy "Allow public view avatar storage"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Allow admin manage avatar storage" on storage.objects;
create policy "Allow admin manage avatar storage"
  on storage.objects for all
  using (bucket_id = 'avatars' and public.is_admin())
  with check (bucket_id = 'avatars' and public.is_admin());

-- ============================================================================
-- 2. PUBLIC AVATAR URL RPC (NO PII / EMAIL EXPOSED FROM PUBLIC.PROFILES)
-- ============================================================================
create or replace function public.get_public_avatar_url()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select nullif(trim(coalesce(avatar_url, '')), '')
  from public.profiles
  where lower(coalesce(role, '')) = 'admin'
    and nullif(trim(coalesce(avatar_url, '')), '') is not null
  order by created_at asc
  limit 1;
$$;

grant execute on function public.get_public_avatar_url() to anon, authenticated;
