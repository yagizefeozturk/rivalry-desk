export type Legacy2026Match = {
  match_number: number
  title: string
  match_date: string
  score_y: number | null
  score_m: number | null
  winner: 'y' | 'm' | null
  decided_by: 'regular' | 'extra_time'
}

export type Legacy2026Event = {
  match_number: number
  minute_raw: string
  minute_sort: number
  team: 'y' | 'm'
  event_type: 'goal' | 'penalty_goal' | 'own_goal' | 'penalty_miss' | 'yellow_card' | 'red_card'
  player_name: string
  assist_name: string | null
  note: string | null
}

export const legacy2026Matches: Legacy2026Match[] = [
  {
    "match_number": 1,
    "title": "Yılbaşı Finali",
    "match_date": "2026-01-01",
    "score_y": 5,
    "score_m": 3,
    "winner": "y",
    "decided_by": "regular"
  },
  {
    "match_number": 2,
    "title": "Ramazan Bayramı Finali",
    "match_date": "2026-03-22",
    "score_y": 2,
    "score_m": 4,
    "winner": "m",
    "decided_by": "regular"
  },
  {
    "match_number": 3,
    "title": "Ulusal Egemenlik ve Çocuk Bayramı Finali",
    "match_date": "2026-04-23",
    "score_y": 2,
    "score_m": 3,
    "winner": "m",
    "decided_by": "regular"
  },
  {
    "match_number": 4,
    "title": "İşçi Bayramı Finali",
    "match_date": "2026-05-01",
    "score_y": 3,
    "score_m": 5,
    "winner": "m",
    "decided_by": "regular"
  },
  {
    "match_number": 5,
    "title": "Atatürk'ü Anma Gençlik ve Spor Bayramı Finali",
    "match_date": "2026-05-19",
    "score_y": 2,
    "score_m": 5,
    "winner": "m",
    "decided_by": "regular"
  },
  {
    "match_number": 6,
    "title": "Kurban Bayramı Finali",
    "match_date": "2026-05-26",
    "score_y": 2,
    "score_m": 6,
    "winner": "m",
    "decided_by": "regular"
  },
  {
    "match_number": 7,
    "title": "Dünya Kupası Milli Maç Finali",
    "match_date": "2026-06-12",
    "score_y": null,
    "score_m": null,
    "winner": null,
    "decided_by": "regular"
  },
  {
    "match_number": 8,
    "title": "LGS Özel Finali",
    "match_date": "2026-06-13",
    "score_y": 4,
    "score_m": 0,
    "winner": "y",
    "decided_by": "regular"
  },
  {
    "match_number": 9,
    "title": "Demokrasi ve Milli Birlik Günü Finali",
    "match_date": "2026-07-15",
    "score_y": 3,
    "score_m": 5,
    "winner": "m",
    "decided_by": "regular"
  },
  {
    "match_number": 10,
    "title": "Zafer Bayramı Finali",
    "match_date": "2026-08-30",
    "score_y": 6,
    "score_m": 4,
    "winner": "y",
    "decided_by": "extra_time"
  },
  {
    "match_number": 11,
    "title": "Cumhuriyet Bayramı Finali",
    "match_date": "2026-10-29",
    "score_y": null,
    "score_m": null,
    "winner": null,
    "decided_by": "regular"
  },
  {
    "match_number": 12,
    "title": "Atatürk'ün Vefatına Saygı Finali",
    "match_date": "2026-11-10",
    "score_y": null,
    "score_m": null,
    "winner": null,
    "decided_by": "regular"
  },
  {
    "match_number": 13,
    "title": "Yılın Son Finali",
    "match_date": "2026-12-31",
    "score_y": null,
    "score_m": null,
    "winner": null,
    "decided_by": "regular"
  }
]

export const legacy2026Events: Legacy2026Event[] = [
  {
    "match_number": 1,
    "minute_raw": "2'",
    "minute_sort": 2,
    "team": "y",
    "event_type": "goal",
    "player_name": "Rashford",
    "assist_name": "Batistuta",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "12'",
    "minute_sort": 12,
    "team": "y",
    "event_type": "goal",
    "player_name": "Raul",
    "assist_name": "Roberto Carlos",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "33'",
    "minute_sort": 33,
    "team": "m",
    "event_type": "goal",
    "player_name": "Orkun Kökçü",
    "assist_name": "Lamine Yamal",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "37'",
    "minute_sort": 37,
    "team": "m",
    "event_type": "goal",
    "player_name": "Van Basten",
    "assist_name": "Lamine Yamal",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "67'",
    "minute_sort": 67,
    "team": "m",
    "event_type": "goal",
    "player_name": "Park Ji-Sung",
    "assist_name": "Van Basten",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "79'",
    "minute_sort": 79,
    "team": "y",
    "event_type": "goal",
    "player_name": "Mbappé",
    "assist_name": "Rashford",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "84'",
    "minute_sort": 84,
    "team": "y",
    "event_type": "goal",
    "player_name": "Neymar",
    "assist_name": "Mbappé",
    "note": null
  },
  {
    "match_number": 1,
    "minute_raw": "90+2'",
    "minute_sort": 92,
    "team": "y",
    "event_type": "goal",
    "player_name": "Neymar",
    "assist_name": "Rashford",
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "6'",
    "minute_sort": 6,
    "team": "y",
    "event_type": "goal",
    "player_name": "Cantona",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "16'",
    "minute_sort": 16,
    "team": "m",
    "event_type": "goal",
    "player_name": "Lamine Yamal",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "34'",
    "minute_sort": 34,
    "team": "m",
    "event_type": "goal",
    "player_name": "Semih Kılıçsoy",
    "assist_name": "Bojan",
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "45'",
    "minute_sort": 45,
    "team": "m",
    "event_type": "goal",
    "player_name": "Lamine Yamal",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "47'",
    "minute_sort": 47,
    "team": "m",
    "event_type": "red_card",
    "player_name": "Cannavaro",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "52'",
    "minute_sort": 52,
    "team": "m",
    "event_type": "goal",
    "player_name": "Alexis Mac Allister",
    "assist_name": "Lamine Yamal",
    "note": null
  },
  {
    "match_number": 2,
    "minute_raw": "86'",
    "minute_sort": 86,
    "team": "y",
    "event_type": "goal",
    "player_name": "Raul",
    "assist_name": "Silvestre",
    "note": null
  },
  {
    "match_number": 3,
    "minute_raw": "15'",
    "minute_sort": 15,
    "team": "y",
    "event_type": "goal",
    "player_name": "Rijkaard",
    "assist_name": "Xabi Alonso",
    "note": null
  },
  {
    "match_number": 3,
    "minute_raw": "49'",
    "minute_sort": 49,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Mattheus",
    "note": null
  },
  {
    "match_number": 3,
    "minute_raw": "59'",
    "minute_sort": 59,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Lamine Yamal",
    "note": null
  },
  {
    "match_number": 3,
    "minute_raw": "70'",
    "minute_sort": 70,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Cannavaro",
    "note": null
  },
  {
    "match_number": 3,
    "minute_raw": "80'",
    "minute_sort": 80,
    "team": "y",
    "event_type": "goal",
    "player_name": "Shevchenko",
    "assist_name": "Xabi Alonso",
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "7'",
    "minute_sort": 7,
    "team": "y",
    "event_type": "goal",
    "player_name": "Anthony",
    "assist_name": "Rijkaard",
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "9'",
    "minute_sort": 9,
    "team": "y",
    "event_type": "goal",
    "player_name": "Dani Olmo",
    "assist_name": "Silvestre",
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "11'",
    "minute_sort": 11,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Mattheus",
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "33'",
    "minute_sort": 33,
    "team": "m",
    "event_type": "goal",
    "player_name": "Mattheus",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "36'",
    "minute_sort": 36,
    "team": "m",
    "event_type": "goal",
    "player_name": "Van Basten",
    "assist_name": "Messi",
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "39'",
    "minute_sort": 39,
    "team": "m",
    "event_type": "penalty_miss",
    "player_name": "Messi",
    "assist_name": null,
    "note": "Messi kaçırdı — Penaltı: Van Basten, Faul: Cannavaro"
  },
  {
    "match_number": 4,
    "minute_raw": "45+1'",
    "minute_sort": 46,
    "team": "m",
    "event_type": "own_goal",
    "player_name": "Kendi Kalesine Gol",
    "assist_name": null,
    "note": "Cannavaro — Eden Hazard'a sayıldı"
  },
  {
    "match_number": 4,
    "minute_raw": "54'",
    "minute_sort": 54,
    "team": "m",
    "event_type": "goal",
    "player_name": "Mattheus",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 4,
    "minute_raw": "58'",
    "minute_sort": 58,
    "team": "y",
    "event_type": "goal",
    "player_name": "Raul",
    "assist_name": "Batistuta",
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "13'",
    "minute_sort": 13,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Busquets",
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "17'",
    "minute_sort": 17,
    "team": "m",
    "event_type": "goal",
    "player_name": "Semih Kılıçsoy",
    "assist_name": "Zanetti",
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "24'",
    "minute_sort": 24,
    "team": "y",
    "event_type": "goal",
    "player_name": "Batistuta",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "33'",
    "minute_sort": 33,
    "team": "m",
    "event_type": "goal",
    "player_name": "Semih Kılıçsoy",
    "assist_name": "Bojan",
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "74'",
    "minute_sort": 74,
    "team": "y",
    "event_type": "goal",
    "player_name": "Shevchenko",
    "assist_name": "Vinicius Junior",
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "75'",
    "minute_sort": 75,
    "team": "m",
    "event_type": "goal",
    "player_name": "Lamine Yamal",
    "assist_name": "Semih Kılıçsoy",
    "note": null
  },
  {
    "match_number": 5,
    "minute_raw": "76'",
    "minute_sort": 76,
    "team": "m",
    "event_type": "goal",
    "player_name": "Semih Kılıçsoy",
    "assist_name": "Orkun Kökçü",
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "17'",
    "minute_sort": 17,
    "team": "m",
    "event_type": "goal",
    "player_name": "Semih Kılıçsoy",
    "assist_name": "Mac Allister",
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "20'",
    "minute_sort": 20,
    "team": "y",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "27'",
    "minute_sort": 27,
    "team": "y",
    "event_type": "goal",
    "player_name": "Dani Olmo",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "67'",
    "minute_sort": 67,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Bojan",
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "71'",
    "minute_sort": 71,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Mattheus",
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "74'",
    "minute_sort": 74,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Park Ji Sung",
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "78'",
    "minute_sort": 78,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Park Ji Sung",
    "note": null
  },
  {
    "match_number": 6,
    "minute_raw": "80'",
    "minute_sort": 80,
    "team": "m",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Messi",
    "note": null
  },
  {
    "match_number": 8,
    "minute_raw": "3'",
    "minute_sort": 3,
    "team": "y",
    "event_type": "goal",
    "player_name": "Raul",
    "assist_name": "Dani Olmo",
    "note": null
  },
  {
    "match_number": 8,
    "minute_raw": "75'",
    "minute_sort": 75,
    "team": "y",
    "event_type": "goal",
    "player_name": "İlhan Mansız",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 8,
    "minute_raw": "80'",
    "minute_sort": 80,
    "team": "y",
    "event_type": "penalty_goal",
    "player_name": "Messi",
    "assist_name": null,
    "note": "Penaltı"
  },
  {
    "match_number": 8,
    "minute_raw": "90+3'",
    "minute_sort": 93,
    "team": "y",
    "event_type": "goal",
    "player_name": "İlhan Mansız",
    "assist_name": "Mac Allister",
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "12'",
    "minute_sort": 12,
    "team": "m",
    "event_type": "goal",
    "player_name": "Bojan Krkic",
    "assist_name": "Messi",
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "30'",
    "minute_sort": 30,
    "team": "m",
    "event_type": "red_card",
    "player_name": "Franco Baresi",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "30'",
    "minute_sort": 30,
    "team": "y",
    "event_type": "penalty_goal",
    "player_name": "Xabi Alonso",
    "assist_name": null,
    "note": "Penaltı"
  },
  {
    "match_number": 9,
    "minute_raw": "60'",
    "minute_sort": 60,
    "team": "y",
    "event_type": "goal",
    "player_name": "Eric Cantona",
    "assist_name": "Desire Doue",
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "68'",
    "minute_sort": 68,
    "team": "m",
    "event_type": "goal",
    "player_name": "Park Ji Sung",
    "assist_name": "Messi",
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "73'",
    "minute_sort": 73,
    "team": "y",
    "event_type": "goal",
    "player_name": "Vinicius Junior",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "75'",
    "minute_sort": 75,
    "team": "m",
    "event_type": "goal",
    "player_name": "Alexis Mac Allister",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "81'",
    "minute_sort": 81,
    "team": "m",
    "event_type": "goal",
    "player_name": "Lamine Yamal",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 9,
    "minute_raw": "90'",
    "minute_sort": 90,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Ferran Torres",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "43'",
    "minute_sort": 43,
    "team": "y",
    "event_type": "penalty_goal",
    "player_name": "Milinkovic-Savic",
    "assist_name": null,
    "note": "Penaltı"
  },
  {
    "match_number": 10,
    "minute_raw": "50'",
    "minute_sort": 50,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "81'",
    "minute_sort": 81,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Mattheus",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "87'",
    "minute_sort": 87,
    "team": "y",
    "event_type": "goal",
    "player_name": "Cantona",
    "assist_name": "Tuncay Şanlı",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "92'",
    "minute_sort": 92,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Bellingham",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "103'",
    "minute_sort": 103,
    "team": "y",
    "event_type": "goal",
    "player_name": "Dani Olmo",
    "assist_name": null,
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "107'",
    "minute_sort": 107,
    "team": "m",
    "event_type": "goal",
    "player_name": "Messi",
    "assist_name": "Dirk Kuyt",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "111'",
    "minute_sort": 111,
    "team": "y",
    "event_type": "goal",
    "player_name": "Cantona",
    "assist_name": "Batistuta",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "112'",
    "minute_sort": 112,
    "team": "y",
    "event_type": "goal",
    "player_name": "Batistuta",
    "assist_name": "Cantona",
    "note": null
  },
  {
    "match_number": 10,
    "minute_raw": "114'",
    "minute_sort": 114,
    "team": "y",
    "event_type": "goal",
    "player_name": "Tuncay Şanlı",
    "assist_name": "Mac Allister",
    "note": null
  }
]
