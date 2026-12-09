-- Encrypted, per-user YouTube refresh credentials and channel metadata.
-- Browser roles have no table privileges or RLS policies; callers use narrowly scoped RPCs.
create table if not exists public.youtube_connections (
  user_id uuid not null references auth.users(id) on delete cascade,
  youtube_channel_id text not null check (youtube_channel_id ~ '^[A-Za-z0-9_-]{1,128}$'),
  channel_title text not null check (length(channel_title) between 1 and 200),
  thumbnail_url text check (thumbnail_url is null or (length(thumbnail_url) <= 2048 and thumbnail_url like 'https://%')),
  granted_scopes text[] not null,
  refresh_token_ciphertext text not null,
  refresh_token_iv text not null,
  refresh_token_tag text not null,
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, youtube_channel_id)
);

alter table public.youtube_connections enable row level security;
revoke all on table public.youtube_connections from anon, authenticated;
-- Intentionally no browser-facing table policies. The security-definer RPCs below
-- derive user identity from auth.uid() and never return the plaintext refresh token.

create or replace function public.save_youtube_connection(
  p_channels jsonb,
  p_refresh_token_ciphertext text,
  p_refresh_token_iv text,
  p_refresh_token_tag text,
  p_scopes text[]
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_channel_id text;
  v_title text;
  v_thumbnail text;
  v_count integer := 0;
begin
  if v_user_id is null then raise exception 'authentication required' using errcode = '28000'; end if;
  if p_channels is null or jsonb_typeof(p_channels) <> 'array' then raise exception 'invalid channel list' using errcode = '22023'; end if;
  if jsonb_array_length(p_channels) < 1 or jsonb_array_length(p_channels) > 50 then raise exception 'invalid channel count' using errcode = '22023'; end if;
  if coalesce(p_refresh_token_ciphertext, '') = '' or coalesce(p_refresh_token_iv, '') = '' or coalesce(p_refresh_token_tag, '') = '' then raise exception 'encrypted credential required' using errcode = '22023'; end if;
  if p_scopes is null or not ('https://www.googleapis.com/auth/youtube.readonly' = any(p_scopes)) or not ('https://www.googleapis.com/auth/youtube.upload' = any(p_scopes)) then raise exception 'required scopes missing' using errcode = '22023'; end if;

  for v_item in select value from jsonb_array_elements(p_channels)
  loop
    v_channel_id := nullif(btrim(v_item->>'id'), '');
    v_title := nullif(btrim(v_item->>'title'), '');
    v_thumbnail := nullif(btrim(v_item->>'thumbnail_url'), '');
    if v_channel_id is null or v_channel_id !~ '^[A-Za-z0-9_-]{1,128}$' then raise exception 'invalid channel id' using errcode = '22023'; end if;
    if v_title is null or length(v_title) > 200 then raise exception 'invalid channel title' using errcode = '22023'; end if;
    if v_thumbnail is not null and (length(v_thumbnail) > 2048 or v_thumbnail not like 'https://%') then raise exception 'invalid thumbnail url' using errcode = '22023'; end if;
  end loop;

  delete from public.youtube_connections where user_id = v_user_id;
  for v_item in select value from jsonb_array_elements(p_channels)
  loop
    insert into public.youtube_connections (
      user_id, youtube_channel_id, channel_title, thumbnail_url, granted_scopes,
      refresh_token_ciphertext, refresh_token_iv, refresh_token_tag
    ) values (
      v_user_id, btrim(v_item->>'id'), btrim(v_item->>'title'), nullif(btrim(v_item->>'thumbnail_url'), ''), p_scopes,
      p_refresh_token_ciphertext, p_refresh_token_iv, p_refresh_token_tag
    );
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

create or replace function public.list_youtube_connections()
returns table (youtube_channel_id text, channel_title text, thumbnail_url text, granted_scopes text[], connected_at timestamptz)
language sql
security definer
set search_path = ''
as $$
  select c.youtube_channel_id, c.channel_title, c.thumbnail_url, c.granted_scopes, c.connected_at
  from public.youtube_connections as c
  where c.user_id = auth.uid()
  order by c.channel_title;
$$;

create or replace function public.get_my_youtube_token_envelope()
returns table (ciphertext text, iv text, tag text)
language sql
security definer
set search_path = ''
as $$
  select c.refresh_token_ciphertext, c.refresh_token_iv, c.refresh_token_tag
  from public.youtube_connections as c
  where c.user_id = auth.uid()
  order by c.connected_at desc
  limit 1;
$$;

create or replace function public.disconnect_youtube_connection()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_count integer;
begin
  if v_user_id is null then raise exception 'authentication required' using errcode = '28000'; end if;
  delete from public.youtube_connections where user_id = v_user_id;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.save_youtube_connection(jsonb, text, text, text, text[]) from public, anon, authenticated;
revoke all on function public.list_youtube_connections() from public, anon, authenticated;
revoke all on function public.get_my_youtube_token_envelope() from public, anon, authenticated;
revoke all on function public.disconnect_youtube_connection() from public, anon, authenticated;
grant execute on function public.save_youtube_connection(jsonb, text, text, text, text[]) to authenticated;
grant execute on function public.list_youtube_connections() to authenticated;
grant execute on function public.get_my_youtube_token_envelope() to authenticated;
grant execute on function public.disconnect_youtube_connection() to authenticated;
