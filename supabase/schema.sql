create extension if not exists pgcrypto;

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  year integer not null unique,
  title text not null,
  champion text check (champion is null or champion in ('cekirgeyagiz', 'muratspsp')),
  champion_reason text,
  status text not null default 'upcoming' check (status in ('completed', 'active', 'upcoming')),
  show_match_list boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  season_year integer not null references public.seasons(year) on update cascade on delete restrict,
  match_number integer not null,
  title text not null,
  match_date date not null,
  score_y integer check (score_y is null or score_y >= 0),
  score_m integer check (score_m is null or score_m >= 0),
  passes_y integer check (passes_y is null or passes_y >= 0),
  passes_m integer check (passes_m is null or passes_m >= 0),
  lineup_y_url text,
  lineup_m_url text,
  shots_y integer check (shots_y is null or shots_y >= 0),
  shots_m integer check (shots_m is null or shots_m >= 0),
  shots_on_y integer check (shots_on_y is null or shots_on_y >= 0),
  shots_on_m integer check (shots_on_m is null or shots_on_m >= 0),
  saves_y integer check (saves_y is null or saves_y >= 0),
  saves_m integer check (saves_m is null or saves_m >= 0),
  corners_y integer check (corners_y is null or corners_y >= 0),
  corners_m integer check (corners_m is null or corners_m >= 0),
  offsides_y integer check (offsides_y is null or offsides_y >= 0),
  offsides_m integer check (offsides_m is null or offsides_m >= 0),
  winner text check (winner is null or winner in ('y', 'm', 'draw')),
  decided_by text check (decided_by is null or decided_by in ('regular', 'extra_time', 'penalties', 'cancelled')),
  is_legacy boolean not null default false,
  is_spotlight boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.match_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  minute_raw text not null,
  minute_sort integer not null check (minute_sort >= 0),
  team text not null check (team in ('y', 'm')),
  event_type text not null check (event_type in ('goal', 'penalty_goal', 'own_goal', 'penalty_miss', 'yellow_card', 'red_card')),
  player_name text not null,
  assist_name text,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.squads (
  team_key text primary key check (team_key in ('y', 'm')),
  display_name text not null,
  formation text not null,
  playstyle text not null,
  image_url text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'reporter')),
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete restrict,
  author_name text not null,
  title text not null check (length(trim(title)) between 4 and 140),
  category text not null default 'Duyuru' check (length(trim(category)) between 2 and 32),
  excerpt text not null check (length(trim(excerpt)) between 12 and 260),
  body text not null check (length(trim(body)) between 30 and 20000),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_publication_idx on public.news (status, published_at desc);
create index if not exists news_author_idx on public.news (author_id, updated_at desc);

create or replace function public.has_site_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = required_role
  );
$$;
revoke all on function public.has_site_role(text) from public;
grant execute on function public.has_site_role(text) to anon, authenticated;

create or replace function public.assign_reporter_by_email(target_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  normalized_email text := lower(trim(target_email));
begin
  if not public.has_site_role('admin') then
    raise exception 'Yalnızca site yöneticisi haberci atayabilir.' using errcode = '42501';
  end if;
  select id into target_user_id from auth.users where lower(email) = normalized_email limit 1;
  if target_user_id is null then
    raise exception 'Bu e-posta ile Supabase Auth hesabı bulunamadı.' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.user_roles where user_id = target_user_id and role = 'admin') then
    raise exception 'Bu hesap zaten yönetici.' using errcode = '22023';
  end if;
  insert into public.user_roles (user_id, role) values (target_user_id, 'reporter')
  on conflict (user_id) do update set role = 'reporter';
end;
$$;

create or replace function public.remove_reporter_by_email(target_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
begin
  if not public.has_site_role('admin') then
    raise exception 'Yalnızca site yöneticisi haberci yetkisini kaldırabilir.' using errcode = '42501';
  end if;
  select id into target_user_id from auth.users where lower(email) = lower(trim(target_email)) limit 1;
  if target_user_id is null then
    raise exception 'Bu e-posta ile Supabase Auth hesabı bulunamadı.' using errcode = 'P0002';
  end if;
  delete from public.user_roles where user_id = target_user_id and role = 'reporter';
end;
$$;
revoke all on function public.assign_reporter_by_email(text) from public, anon;
revoke all on function public.remove_reporter_by_email(text) from public, anon;
grant execute on function public.assign_reporter_by_email(text) to authenticated;
grant execute on function public.remove_reporter_by_email(text) to authenticated;

create or replace function public.touch_news_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, now());
  else
    new.published_at := null;
  end if;
  return new;
end;
$$;
drop trigger if exists news_touch_fields on public.news;
create trigger news_touch_fields before insert or update on public.news
for each row execute function public.touch_news_fields();

create index if not exists matches_season_date_idx on public.matches (season_year, match_date desc);
create unique index if not exists matches_single_spotlight_idx on public.matches (is_spotlight) where is_spotlight;
create index if not exists match_events_match_minute_idx on public.match_events (match_id, minute_sort);

alter table public.seasons enable row level security;
alter table public.matches enable row level security;
alter table public.match_events enable row level security;
alter table public.squads enable row level security;
alter table public.user_roles enable row level security;
alter table public.news enable row level security;

grant select on public.news to anon, authenticated;
grant insert, update, delete on public.news to authenticated;
grant select on public.user_roles to authenticated;

drop policy if exists "Public can read seasons" on public.seasons;
create policy "Public can read seasons" on public.seasons for select to anon, authenticated using (true);
drop policy if exists "Authenticated users can insert seasons" on public.seasons;
create policy "Authenticated users can insert seasons" on public.seasons for insert to authenticated with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can update seasons" on public.seasons;
create policy "Authenticated users can update seasons" on public.seasons for update to authenticated using (public.has_site_role('admin')) with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can delete seasons" on public.seasons;
create policy "Authenticated users can delete seasons" on public.seasons for delete to authenticated using (public.has_site_role('admin'));

drop policy if exists "Public can read matches" on public.matches;
create policy "Public can read matches" on public.matches for select to anon, authenticated using (true);
drop policy if exists "Authenticated users can insert matches" on public.matches;
create policy "Authenticated users can insert matches" on public.matches for insert to authenticated with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can update matches" on public.matches;
create policy "Authenticated users can update matches" on public.matches for update to authenticated using (public.has_site_role('admin')) with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can delete matches" on public.matches;
create policy "Authenticated users can delete matches" on public.matches for delete to authenticated using (public.has_site_role('admin'));

drop policy if exists "Public can read match events" on public.match_events;
create policy "Public can read match events" on public.match_events for select to anon, authenticated using (true);
drop policy if exists "Authenticated users can insert match events" on public.match_events;
create policy "Authenticated users can insert match events" on public.match_events for insert to authenticated with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can update match events" on public.match_events;
create policy "Authenticated users can update match events" on public.match_events for update to authenticated using (public.has_site_role('admin')) with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can delete match events" on public.match_events;
create policy "Authenticated users can delete match events" on public.match_events for delete to authenticated using (public.has_site_role('admin'));

drop policy if exists "Public can read squads" on public.squads;
create policy "Public can read squads" on public.squads for select to anon, authenticated using (true);
drop policy if exists "Authenticated users can insert squads" on public.squads;
create policy "Authenticated users can insert squads" on public.squads for insert to authenticated with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can update squads" on public.squads;
create policy "Authenticated users can update squads" on public.squads for update to authenticated using (public.has_site_role('admin')) with check (public.has_site_role('admin'));
drop policy if exists "Authenticated users can delete squads" on public.squads;
create policy "Authenticated users can delete squads" on public.squads for delete to authenticated using (public.has_site_role('admin'));

drop policy if exists "Users can read own role; admins read all" on public.user_roles;
create policy "Users can read own role; admins read all" on public.user_roles for select to authenticated
using (user_id = (select auth.uid()) or public.has_site_role('admin'));
drop policy if exists "Admins manage site roles" on public.user_roles;
create policy "Admins manage site roles" on public.user_roles for all to authenticated
using (public.has_site_role('admin')) with check (public.has_site_role('admin'));

drop policy if exists "Public can read published news" on public.news;
create policy "Public can read published news" on public.news for select to anon, authenticated
using (status = 'published' or (author_id = (select auth.uid()) and public.has_site_role('reporter')) or public.has_site_role('admin'));
drop policy if exists "Reporters and admins can create news" on public.news;
create policy "Reporters and admins can create news" on public.news for insert to authenticated
with check (author_id = (select auth.uid()) and (public.has_site_role('reporter') or public.has_site_role('admin')));
drop policy if exists "Authors and admins can update news" on public.news;
create policy "Authors and admins can update news" on public.news for update to authenticated
using ((author_id = (select auth.uid()) and public.has_site_role('reporter')) or public.has_site_role('admin'))
with check ((author_id = (select auth.uid()) and public.has_site_role('reporter')) or public.has_site_role('admin'));
drop policy if exists "Authors and admins can delete news" on public.news;
create policy "Authors and admins can delete news" on public.news for delete to authenticated
using ((author_id = (select auth.uid()) and public.has_site_role('reporter')) or public.has_site_role('admin'));

insert into storage.buckets (id, name, public)
values ('squads', 'squads', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public can read squad images" on storage.objects;
create policy "Public can read squad images" on storage.objects for select to anon, authenticated using (bucket_id = 'squads');
drop policy if exists "Authenticated users can upload squad images" on storage.objects;
create policy "Authenticated users can upload squad images" on storage.objects for insert to authenticated with check (bucket_id = 'squads' and public.has_site_role('admin'));
drop policy if exists "Authenticated users can update squad images" on storage.objects;
create policy "Authenticated users can update squad images" on storage.objects for update to authenticated using (bucket_id = 'squads' and public.has_site_role('admin')) with check (bucket_id = 'squads' and public.has_site_role('admin'));
drop policy if exists "Authenticated users can delete squad images" on storage.objects;
create policy "Authenticated users can delete squad images" on storage.objects for delete to authenticated using (bucket_id = 'squads' and public.has_site_role('admin'));

-- Keep public match and event changes available to the app's live statistics refresh.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime' and not puballtables) then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'matches') then
      execute 'alter publication supabase_realtime add table public.matches';
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'match_events') then
      execute 'alter publication supabase_realtime add table public.match_events';
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'news') then
      execute 'alter publication supabase_realtime add table public.news';
    end if;
  end if;
end $$;

alter table public.news add column if not exists image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('news', 'news', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Editors can upload news photos" on storage.objects;
create policy "Editors can upload news photos" on storage.objects for insert to authenticated
with check (bucket_id = 'news' and (public.has_site_role('admin') or public.has_site_role('reporter')));
