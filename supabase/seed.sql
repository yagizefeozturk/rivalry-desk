insert into public.seasons (year, title, champion, champion_reason, status, show_match_list, notes)
values
  (2025, '2025 Sezonu', 'muratspsp', 'Gol Farkı Üstünlüğü ile', 'completed', true, null),
  (2026, '2026 Sezonu', 'muratspsp', 'Sezon Şampiyonu', 'completed', true, 'Eski HTML arşivindeki 13 final ve bulunan dakika olayları aktarılmıştır.')
on conflict (year) do update set
  title = excluded.title,
  champion = excluded.champion,
  champion_reason = excluded.champion_reason,
  status = excluded.status,
  show_match_list = excluded.show_match_list,
  notes = excluded.notes;

insert into public.matches (
  id, season_year, match_number, title, match_date, score_y, score_m, winner, decided_by, is_legacy, is_spotlight, note
)
values
  ('25000000-0000-4000-8000-000000000001', 2025, 1, 'Ulusal Egemenlik ve Çocuk Bayramı', '2025-04-23', null, null, 'draw', 'cancelled', true, false, 'Maç kapandı'),
  ('25000000-0000-4000-8000-000000000002', 2025, 2, 'İşçi & Dayanışma Bayramı', '2025-05-01', 6, 5, 'y', 'regular', true, false, null),
  ('25000000-0000-4000-8000-000000000003', 2025, 3, 'Atatürk''ü Anma & Gençlik Bayramı', '2025-05-19', 2, 4, 'm', 'regular', true, false, null),
  ('25000000-0000-4000-8000-000000000004', 2025, 4, 'Zafer Bayramı', '2025-08-30', 2, 3, 'm', 'regular', true, false, null),
  ('25000000-0000-4000-8000-000000000005', 2025, 5, 'Cumhuriyet Bayramı', '2025-10-29', 3, 3, 'y', 'penalties', true, false, 'Penaltıyla cekirgeyagiz'),
  ('25000000-0000-4000-8000-000000000006', 2025, 6, 'Atatürk''ü Anma Günü', '2025-11-10', 3, 2, 'y', 'regular', true, false, null),
  ('25000000-0000-4000-8000-000000000007', 2025, 7, 'Yılsonu Büyük Finali', '2025-12-31', 0, 7, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000013', 2026, 13, 'Yılın Son Finali', '2026-12-31', 5, 4, 'y', 'regular', false, true, null)
on conflict (id) do update set
  season_year = excluded.season_year,
  match_number = excluded.match_number,
  title = excluded.title,
  match_date = excluded.match_date,
  score_y = excluded.score_y,
  score_m = excluded.score_m,
  winner = excluded.winner,
  decided_by = excluded.decided_by,
  is_legacy = excluded.is_legacy,
  is_spotlight = excluded.is_spotlight,
  note = excluded.note;

insert into public.squads (team_key, display_name, formation, playstyle, image_url)
values
  ('y', 'cekirgeyagiz', '3-4-3', 'Hızlı Kontratak', '/squads/cekirgeyagiz.jpg'),
  ('m', 'muratspsp', '4-1-2-3', 'Hızlı Kontratak', '/squads/muratspsp.jpg')
on conflict (team_key) do update set
  display_name = excluded.display_name,
  formation = excluded.formation,
  playstyle = excluded.playstyle,
  image_url = excluded.image_url,
  updated_at = now();

-- Imported from the supplied 2026 HTML archive. IDs are stable so this seed can be rerun safely.
insert into public.matches (
  id, season_year, match_number, title, match_date, score_y, score_m, winner, decided_by, is_legacy, is_spotlight, note
)
values
  ('26000000-0000-4000-8000-000000000001', 2026, 1, 'Yılbaşı Finali', '2026-01-01', 5, 3, 'y', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000002', 2026, 2, 'Ramazan Bayramı Finali', '2026-03-22', 2, 4, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000003', 2026, 3, 'Ulusal Egemenlik ve Çocuk Bayramı Finali', '2026-04-23', 2, 3, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000004', 2026, 4, 'İşçi Bayramı Finali', '2026-05-01', 3, 5, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000005', 2026, 5, 'Atatürk''ü Anma Gençlik ve Spor Bayramı Finali', '2026-05-19', 2, 5, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000006', 2026, 6, 'Kurban Bayramı Finali', '2026-05-26', 2, 6, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000007', 2026, 7, 'Dünya Kupası Milli Maç Finali', '2026-06-12', null, null, null, 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000008', 2026, 8, 'LGS Özel Finali', '2026-06-13', 4, 0, 'y', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000009', 2026, 9, 'Demokrasi ve Milli Birlik Günü Finali', '2026-07-15', 3, 5, 'm', 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000010', 2026, 10, 'Zafer Bayramı Finali', '2026-08-30', 6, 4, 'y', 'extra_time', true, false, null),
  ('26000000-0000-4000-8000-000000000011', 2026, 11, 'Cumhuriyet Bayramı Finali', '2026-10-29', null, null, null, 'regular', true, false, null),
  ('26000000-0000-4000-8000-000000000012', 2026, 12, 'Atatürk''ün Vefatına Saygı Finali', '2026-11-10', null, null, null, 'regular', true, false, null)
on conflict (id) do update set
  season_year = excluded.season_year,
  match_number = excluded.match_number,
  title = excluded.title,
  match_date = excluded.match_date,
  score_y = excluded.score_y,
  score_m = excluded.score_m,
  winner = excluded.winner,
  decided_by = excluded.decided_by,
  is_legacy = excluded.is_legacy,
  is_spotlight = excluded.is_spotlight,
  note = excluded.note;

insert into public.match_events (
  id, match_id, minute_raw, minute_sort, team, event_type, player_name, assist_name, note
)
values
  ('26202600-0000-4000-8000-000000000001', '26000000-0000-4000-8000-000000000001', '2''', 2, 'y', 'goal', 'Rashford', 'Batistuta', null),
  ('26202600-0000-4000-8000-000000000002', '26000000-0000-4000-8000-000000000001', '12''', 12, 'y', 'goal', 'Raul', 'Roberto Carlos', null),
  ('26202600-0000-4000-8000-000000000003', '26000000-0000-4000-8000-000000000001', '33''', 33, 'm', 'goal', 'Orkun Kökçü', 'Lamine Yamal', null),
  ('26202600-0000-4000-8000-000000000004', '26000000-0000-4000-8000-000000000001', '37''', 37, 'm', 'goal', 'Van Basten', 'Lamine Yamal', null),
  ('26202600-0000-4000-8000-000000000005', '26000000-0000-4000-8000-000000000001', '67''', 67, 'm', 'goal', 'Park Ji-Sung', 'Van Basten', null),
  ('26202600-0000-4000-8000-000000000006', '26000000-0000-4000-8000-000000000001', '79''', 79, 'y', 'goal', 'Mbappé', 'Rashford', null),
  ('26202600-0000-4000-8000-000000000007', '26000000-0000-4000-8000-000000000001', '84''', 84, 'y', 'goal', 'Neymar', 'Mbappé', null),
  ('26202600-0000-4000-8000-000000000008', '26000000-0000-4000-8000-000000000001', '90+2''', 92, 'y', 'goal', 'Neymar', 'Rashford', null),
  ('26202600-0000-4000-8000-000000000009', '26000000-0000-4000-8000-000000000002', '6''', 6, 'y', 'goal', 'Cantona', null, null),
  ('26202600-0000-4000-8000-000000000010', '26000000-0000-4000-8000-000000000002', '16''', 16, 'm', 'goal', 'Lamine Yamal', null, null),
  ('26202600-0000-4000-8000-000000000011', '26000000-0000-4000-8000-000000000002', '34''', 34, 'm', 'goal', 'Semih Kılıçsoy', 'Bojan', null),
  ('26202600-0000-4000-8000-000000000012', '26000000-0000-4000-8000-000000000002', '45''', 45, 'm', 'goal', 'Lamine Yamal', null, null),
  ('26202600-0000-4000-8000-000000000013', '26000000-0000-4000-8000-000000000002', '47''', 47, 'm', 'red_card', 'Cannavaro', null, null),
  ('26202600-0000-4000-8000-000000000014', '26000000-0000-4000-8000-000000000002', '52''', 52, 'm', 'goal', 'Alexis Mac Allister', 'Lamine Yamal', null),
  ('26202600-0000-4000-8000-000000000015', '26000000-0000-4000-8000-000000000002', '86''', 86, 'y', 'goal', 'Raul', 'Silvestre', null),
  ('26202600-0000-4000-8000-000000000016', '26000000-0000-4000-8000-000000000003', '15''', 15, 'y', 'goal', 'Rijkaard', 'Xabi Alonso', null),
  ('26202600-0000-4000-8000-000000000017', '26000000-0000-4000-8000-000000000003', '49''', 49, 'm', 'goal', 'Tuncay Şanlı', 'Mattheus', null),
  ('26202600-0000-4000-8000-000000000018', '26000000-0000-4000-8000-000000000003', '59''', 59, 'm', 'goal', 'Tuncay Şanlı', 'Lamine Yamal', null),
  ('26202600-0000-4000-8000-000000000019', '26000000-0000-4000-8000-000000000003', '70''', 70, 'm', 'goal', 'Tuncay Şanlı', 'Cannavaro', null),
  ('26202600-0000-4000-8000-000000000020', '26000000-0000-4000-8000-000000000003', '80''', 80, 'y', 'goal', 'Shevchenko', 'Xabi Alonso', null),
  ('26202600-0000-4000-8000-000000000021', '26000000-0000-4000-8000-000000000004', '7''', 7, 'y', 'goal', 'Anthony', 'Rijkaard', null),
  ('26202600-0000-4000-8000-000000000022', '26000000-0000-4000-8000-000000000004', '9''', 9, 'y', 'goal', 'Dani Olmo', 'Silvestre', null),
  ('26202600-0000-4000-8000-000000000023', '26000000-0000-4000-8000-000000000004', '11''', 11, 'm', 'goal', 'Messi', 'Mattheus', null),
  ('26202600-0000-4000-8000-000000000024', '26000000-0000-4000-8000-000000000004', '33''', 33, 'm', 'goal', 'Mattheus', null, null),
  ('26202600-0000-4000-8000-000000000025', '26000000-0000-4000-8000-000000000004', '36''', 36, 'm', 'goal', 'Van Basten', 'Messi', null),
  ('26202600-0000-4000-8000-000000000026', '26000000-0000-4000-8000-000000000004', '39''', 39, 'm', 'penalty_miss', 'Messi', null, 'Messi kaçırdı — Penaltı: Van Basten, Faul: Cannavaro'),
  ('26202600-0000-4000-8000-000000000027', '26000000-0000-4000-8000-000000000004', '45+1''', 46, 'm', 'own_goal', 'Kendi Kalesine Gol', null, 'Cannavaro — Eden Hazard''a sayıldı'),
  ('26202600-0000-4000-8000-000000000028', '26000000-0000-4000-8000-000000000004', '54''', 54, 'm', 'goal', 'Mattheus', null, null),
  ('26202600-0000-4000-8000-000000000029', '26000000-0000-4000-8000-000000000004', '58''', 58, 'y', 'goal', 'Raul', 'Batistuta', null),
  ('26202600-0000-4000-8000-000000000030', '26000000-0000-4000-8000-000000000005', '13''', 13, 'm', 'goal', 'Messi', 'Busquets', null),
  ('26202600-0000-4000-8000-000000000031', '26000000-0000-4000-8000-000000000005', '17''', 17, 'm', 'goal', 'Semih Kılıçsoy', 'Zanetti', null),
  ('26202600-0000-4000-8000-000000000032', '26000000-0000-4000-8000-000000000005', '24''', 24, 'y', 'goal', 'Batistuta', null, null),
  ('26202600-0000-4000-8000-000000000033', '26000000-0000-4000-8000-000000000005', '33''', 33, 'm', 'goal', 'Semih Kılıçsoy', 'Bojan', null),
  ('26202600-0000-4000-8000-000000000034', '26000000-0000-4000-8000-000000000005', '74''', 74, 'y', 'goal', 'Shevchenko', 'Vinicius Junior', null),
  ('26202600-0000-4000-8000-000000000035', '26000000-0000-4000-8000-000000000005', '75''', 75, 'm', 'goal', 'Lamine Yamal', 'Semih Kılıçsoy', null),
  ('26202600-0000-4000-8000-000000000036', '26000000-0000-4000-8000-000000000005', '76''', 76, 'm', 'goal', 'Semih Kılıçsoy', 'Orkun Kökçü', null),
  ('26202600-0000-4000-8000-000000000037', '26000000-0000-4000-8000-000000000006', '17''', 17, 'm', 'goal', 'Semih Kılıçsoy', 'Mac Allister', null),
  ('26202600-0000-4000-8000-000000000038', '26000000-0000-4000-8000-000000000006', '20''', 20, 'y', 'goal', 'Messi', null, null),
  ('26202600-0000-4000-8000-000000000039', '26000000-0000-4000-8000-000000000006', '27''', 27, 'y', 'goal', 'Dani Olmo', null, null),
  ('26202600-0000-4000-8000-000000000040', '26000000-0000-4000-8000-000000000006', '67''', 67, 'm', 'goal', 'Messi', 'Bojan', null),
  ('26202600-0000-4000-8000-000000000041', '26000000-0000-4000-8000-000000000006', '71''', 71, 'm', 'goal', 'Tuncay Şanlı', 'Mattheus', null),
  ('26202600-0000-4000-8000-000000000042', '26000000-0000-4000-8000-000000000006', '74''', 74, 'm', 'goal', 'Tuncay Şanlı', 'Park Ji Sung', null),
  ('26202600-0000-4000-8000-000000000043', '26000000-0000-4000-8000-000000000006', '78''', 78, 'm', 'goal', 'Tuncay Şanlı', 'Park Ji Sung', null),
  ('26202600-0000-4000-8000-000000000044', '26000000-0000-4000-8000-000000000006', '80''', 80, 'm', 'goal', 'Tuncay Şanlı', 'Messi', null),
  ('26202600-0000-4000-8000-000000000045', '26000000-0000-4000-8000-000000000008', '3''', 3, 'y', 'goal', 'Raul', 'Dani Olmo', null),
  ('26202600-0000-4000-8000-000000000046', '26000000-0000-4000-8000-000000000008', '75''', 75, 'y', 'goal', 'İlhan Mansız', null, null),
  ('26202600-0000-4000-8000-000000000047', '26000000-0000-4000-8000-000000000008', '80''', 80, 'y', 'penalty_goal', 'Messi', null, 'Penaltı'),
  ('26202600-0000-4000-8000-000000000048', '26000000-0000-4000-8000-000000000008', '90+3''', 93, 'y', 'goal', 'İlhan Mansız', 'Mac Allister', null),
  ('26202600-0000-4000-8000-000000000049', '26000000-0000-4000-8000-000000000009', '12''', 12, 'm', 'goal', 'Bojan Krkic', 'Messi', null),
  ('26202600-0000-4000-8000-000000000050', '26000000-0000-4000-8000-000000000009', '30''', 30, 'm', 'red_card', 'Franco Baresi', null, null),
  ('26202600-0000-4000-8000-000000000051', '26000000-0000-4000-8000-000000000009', '30''', 30, 'y', 'penalty_goal', 'Xabi Alonso', null, 'Penaltı'),
  ('26202600-0000-4000-8000-000000000052', '26000000-0000-4000-8000-000000000009', '60''', 60, 'y', 'goal', 'Eric Cantona', 'Desire Doue', null),
  ('26202600-0000-4000-8000-000000000053', '26000000-0000-4000-8000-000000000009', '68''', 68, 'm', 'goal', 'Park Ji Sung', 'Messi', null),
  ('26202600-0000-4000-8000-000000000054', '26000000-0000-4000-8000-000000000009', '73''', 73, 'y', 'goal', 'Vinicius Junior', null, null),
  ('26202600-0000-4000-8000-000000000055', '26000000-0000-4000-8000-000000000009', '75''', 75, 'm', 'goal', 'Alexis Mac Allister', null, null),
  ('26202600-0000-4000-8000-000000000056', '26000000-0000-4000-8000-000000000009', '81''', 81, 'm', 'goal', 'Lamine Yamal', null, null),
  ('26202600-0000-4000-8000-000000000057', '26000000-0000-4000-8000-000000000009', '90''', 90, 'm', 'goal', 'Messi', 'Ferran Torres', null),
  ('26202600-0000-4000-8000-000000000058', '26000000-0000-4000-8000-000000000010', '43''', 43, 'y', 'penalty_goal', 'Milinkovic-Savic', null, 'Penaltı'),
  ('26202600-0000-4000-8000-000000000059', '26000000-0000-4000-8000-000000000010', '50''', 50, 'm', 'goal', 'Messi', null, null),
  ('26202600-0000-4000-8000-000000000060', '26000000-0000-4000-8000-000000000010', '81''', 81, 'm', 'goal', 'Messi', 'Mattheus', null),
  ('26202600-0000-4000-8000-000000000061', '26000000-0000-4000-8000-000000000010', '87''', 87, 'y', 'goal', 'Cantona', 'Tuncay Şanlı', null),
  ('26202600-0000-4000-8000-000000000062', '26000000-0000-4000-8000-000000000010', '92''', 92, 'm', 'goal', 'Messi', 'Bellingham', null),
  ('26202600-0000-4000-8000-000000000063', '26000000-0000-4000-8000-000000000010', '103''', 103, 'y', 'goal', 'Dani Olmo', null, null),
  ('26202600-0000-4000-8000-000000000064', '26000000-0000-4000-8000-000000000010', '107''', 107, 'm', 'goal', 'Messi', 'Dirk Kuyt', null),
  ('26202600-0000-4000-8000-000000000065', '26000000-0000-4000-8000-000000000010', '111''', 111, 'y', 'goal', 'Cantona', 'Batistuta', null),
  ('26202600-0000-4000-8000-000000000066', '26000000-0000-4000-8000-000000000010', '112''', 112, 'y', 'goal', 'Batistuta', 'Cantona', null),
  ('26202600-0000-4000-8000-000000000067', '26000000-0000-4000-8000-000000000010', '114''', 114, 'y', 'goal', 'Tuncay Şanlı', 'Mac Allister', null)
on conflict (id) do update set
  match_id = excluded.match_id,
  minute_raw = excluded.minute_raw,
  minute_sort = excluded.minute_sort,
  team = excluded.team,
  event_type = excluded.event_type,
  player_name = excluded.player_name,
  assist_name = excluded.assist_name,
  note = excluded.note;
