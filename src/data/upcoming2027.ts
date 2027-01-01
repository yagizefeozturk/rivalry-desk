export type UpcomingFinal = {
  id: string
  match_number: number
  title: string
  match_date: string
  date_label: string
  note?: string
}

export const upcoming2027Finals: UpcomingFinal[] = [
  {
    id: '2027-01',
    match_number: 1,
    title: 'Yılbaşı Finali',
    match_date: '2027-01-01',
    date_label: '1 Ocak 2027',
  },
  {
    id: '2027-02',
    match_number: 2,
    title: 'Ramazan Bayramı Finali',
    match_date: '2027-03-09',
    date_label: '9–11 Mart 2027',
    note: 'Arefe: 8 Mart Pazartesi',
  },
  {
    id: '2027-03',
    match_number: 3,
    title: 'Ulusal Egemenlik ve Çocuk Bayramı Finali',
    match_date: '2027-04-23',
    date_label: '23 Nisan 2027',
  },
  {
    id: '2027-04',
    match_number: 4,
    title: 'İşçi Bayramı Finali',
    match_date: '2027-05-01',
    date_label: '1 Mayıs 2027',
  },
  {
    id: '2027-05',
    match_number: 5,
    title: 'Kurban Bayramı Finali',
    match_date: '2027-05-16',
    date_label: '16–19 Mayıs 2027',
    note: 'Arefe: 15 Mayıs Cumartesi · Son gün 19 Mayıs ile aynı',
  },
  {
    id: '2027-06',
    match_number: 6,
    title: "Atatürk'ü Anma Gençlik ve Spor Bayramı Finali",
    match_date: '2027-05-19',
    date_label: '19 Mayıs 2027',
    note: 'Kurban Bayramı 4. günü ile çakışıyor',
  },
  {
    id: '2027-07',
    match_number: 7,
    title: 'Demokrasi ve Milli Birlik Günü Finali',
    match_date: '2027-07-15',
    date_label: '15 Temmuz 2027',
  },
  {
    id: '2027-08',
    match_number: 8,
    title: 'Zafer Bayramı Finali',
    match_date: '2027-08-30',
    date_label: '30 Ağustos 2027',
  },
  {
    id: '2027-09',
    match_number: 9,
    title: 'Cumhuriyet Bayramı Finali',
    match_date: '2027-10-29',
    date_label: '29 Ekim 2027',
  },
  {
    id: '2027-10',
    match_number: 10,
    title: "Atatürk'ün Vefatına Saygı Finali",
    match_date: '2027-11-10',
    date_label: '10 Kasım 2027',
  },
  {
    id: '2027-11',
    match_number: 11,
    title: 'Yılın Son Finali',
    match_date: '2027-12-31',
    date_label: '31 Aralık 2027',
  },
]
