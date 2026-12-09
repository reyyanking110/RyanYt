-- RyanYt private raw-video storage. Safe to apply to a dedicated project after review.
-- The bucket is intentionally private; user-scoped paths and RLS prevent cross-account access.
create table if not exists public.video_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  object_path text not null unique check (object_path like user_id::text || '/%'),
  original_name text not null,
  mime_type text not null check (mime_type in ('video/mp4','video/quicktime','video/webm','video/x-matroska')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 52428800),
  status text not null default 'uploaded' check (status in ('uploaded','processing','ready','failed')),
  created_at timestamptz not null default now()
);
create index if not exists video_assets_user_created_idx on public.video_assets(user_id, created_at desc);
alter table public.video_assets enable row level security;
drop policy if exists "video assets owner access" on public.video_assets;
create policy "video assets owner access" on public.video_assets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('raw-videos', 'raw-videos', false, 52428800,
  array['video/mp4','video/quicktime','video/webm','video/x-matroska'])
on conflict (id) do update set public = false, file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "raw video owner read" on storage.objects;
drop policy if exists "raw video owner insert" on storage.objects;
drop policy if exists "raw video owner delete" on storage.objects;
drop policy if exists "raw video owner update" on storage.objects;
create policy "raw video owner read" on storage.objects for select to authenticated
  using (bucket_id = 'raw-videos' and (storage.foldername(name))[1] = (select auth.uid()::text));
create policy "raw video owner insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'raw-videos' and (storage.foldername(name))[1] = (select auth.uid()::text));
create policy "raw video owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'raw-videos' and (storage.foldername(name))[1] = (select auth.uid()::text));
create policy "raw video owner update" on storage.objects for update to authenticated
  using (bucket_id = 'raw-videos' and (storage.foldername(name))[1] = (select auth.uid()::text))
  with check (bucket_id = 'raw-videos' and (storage.foldername(name))[1] = (select auth.uid()::text));
