alter table public.news add column if not exists image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('news', 'news', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Editors can upload news photos" on storage.objects;
create policy "Editors can upload news photos" on storage.objects for insert to authenticated
with check (bucket_id = 'news' and (public.has_site_role('admin') or public.has_site_role('reporter')));
