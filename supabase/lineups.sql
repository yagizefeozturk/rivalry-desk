alter table public.matches
  add column if not exists lineup_y_url text,
  add column if not exists lineup_m_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lineups', 'lineups', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can upload lineups" on storage.objects;
create policy "Admins can upload lineups" on storage.objects for insert to authenticated
with check (bucket_id = 'lineups' and public.has_site_role('admin'));
