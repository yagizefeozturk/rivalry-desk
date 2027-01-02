alter table public.matches
  add column if not exists shots_y integer check (shots_y is null or shots_y >= 0),
  add column if not exists shots_m integer check (shots_m is null or shots_m >= 0),
  add column if not exists shots_on_y integer check (shots_on_y is null or shots_on_y >= 0),
  add column if not exists shots_on_m integer check (shots_on_m is null or shots_on_m >= 0),
  add column if not exists saves_y integer check (saves_y is null or saves_y >= 0),
  add column if not exists saves_m integer check (saves_m is null or saves_m >= 0),
  add column if not exists corners_y integer check (corners_y is null or corners_y >= 0),
  add column if not exists corners_m integer check (corners_m is null or corners_m >= 0),
  add column if not exists offsides_y integer check (offsides_y is null or offsides_y >= 0),
  add column if not exists offsides_m integer check (offsides_m is null or offsides_m >= 0);
