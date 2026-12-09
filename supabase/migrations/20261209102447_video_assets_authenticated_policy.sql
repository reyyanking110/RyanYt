-- Restrict the per-user metadata policy to authenticated sessions only.
alter policy "video assets owner access" on public.video_assets to authenticated;
