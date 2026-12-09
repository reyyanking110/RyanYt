-- Apply in Supabase SQL editor. Every user-owned row uses RLS; no public reads.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  youtube_channel_id text not null,
  title text not null,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  unique(user_id, youtube_channel_id)
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  channel_id uuid references public.channels(id) on delete set null,
  title text not null default 'Untitled project',
  status text not null default 'draft' check (status in ('draft','processing','ready','scheduled','published','failed')),
  source_path text,
  output_path text,
  metadata jsonb not null default '{}'::jsonb,
  scheduled_at timestamptz,
  youtube_video_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete cascade,
  video_id text,
  captured_at timestamptz not null default now(),
  views bigint,
  watch_time_minutes numeric,
  impressions bigint,
  click_through_rate numeric,
  audience_retention jsonb,
  source text not null default 'youtube'
);
alter table public.profiles enable row level security;
alter table public.channels enable row level security;
alter table public.projects enable row level security;
alter table public.analytics_snapshots enable row level security;
create policy "profile owner access" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "channel owner access" on public.channels for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project owner access" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "analytics owner access" on public.analytics_snapshots for select using (auth.uid() = user_id);
create index if not exists projects_user_updated_idx on public.projects(user_id, updated_at desc);
create index if not exists analytics_owner_captured_idx on public.analytics_snapshots(user_id, captured_at desc);
-- Do NOT store OAuth refresh tokens in browser-readable tables. Store encrypted tokens
-- in a private server-only vault/table with service-role access and strict audit controls.
