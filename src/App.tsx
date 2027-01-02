import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDownToLine, ArrowRight, Award, BarChart3, CalendarDays, Check,
  CircleUserRound, Clock3, Cloud, Crosshair, Database, Eye, Flag, Goal,
  Image as ImageIcon, LockKeyhole, LogOut, Menu, Newspaper, PenLine, Pencil, Plus,
  Send, Shield, ShieldAlert, Swords, Trash2, Trophy, Upload, UserRoundPlus, X, Zap,
} from 'lucide-react'
import { supabase, supabaseConfigMessage } from './lib/supabase'
import { legacy2026Events, legacy2026Matches } from './data/legacy2026'
import { upcoming2027Finals } from './data/upcoming2027'

type Team = 'y' | 'm'
type EventType = 'goal' | 'penalty_goal' | 'own_goal' | 'penalty_miss' | 'yellow_card' | 'red_card'
type EventRecord = {
  id?: string
  match_id?: string
  minute_raw: string
  minute_sort: number
  team: Team
  event_type: EventType
  player_name: string
  assist_name: string | null
  note: string | null
}
type MatchRecord = {
  id: string
  season_year: number
  match_number: number
  title: string
  match_date: string
  score_y: number | null
  score_m: number | null
  passes_y?: number | null
  passes_m?: number | null
  lineup_y_url?: string | null
  lineup_m_url?: string | null
  shots_y?: number | null
  shots_m?: number | null
  shots_on_y?: number | null
  shots_on_m?: number | null
  saves_y?: number | null
  saves_m?: number | null
  corners_y?: number | null
  corners_m?: number | null
  offsides_y?: number | null
  offsides_m?: number | null
  winner: 'y' | 'm' | 'draw' | null
  decided_by: 'regular' | 'extra_time' | 'penalties' | 'cancelled' | null
  is_legacy: boolean
  is_spotlight: boolean
  note: string | null
}
type Squad = { team_key: Team; display_name: string; formation: string; playstyle: string; image_url: string }
type SeasonRecord = { id: string; year: number; title: string; champion: 'cekirgeyagiz' | 'muratspsp' | null; champion_reason: string | null; status: 'completed' | 'active' | 'upcoming'; show_match_list: boolean; notes: string | null; created_at?: string }
type User = { id: string; email?: string }
type AccessRole = 'admin' | 'reporter'
type NewsStatus = 'draft' | 'published'
type NewsRecord = { id: string; author_id: string; author_name: string; title: string; category: string; excerpt: string; body: string; image_url?: string | null; status: NewsStatus; published_at: string | null; created_at: string; updated_at: string }
type NewsDraft = Pick<NewsRecord, 'title' | 'category' | 'excerpt' | 'body' | 'image_url'>
type ModalType = 'auth' | 'season-2025' | 'season-2026' | 'squad' | 'match' | 'match-detail' | 'news-edit' | 'news-detail' | 'lightbox' | null
type MatchForm = {
  id?: string
  season_year: string
  match_number: string
  title: string
  match_date: string
  score_y: string
  score_m: string
  passes_y: string
  passes_m: string
  lineup_y_url: string
  lineup_m_url: string
  shots_y: string
  shots_m: string
  shots_on_y: string
  shots_on_m: string
  saves_y: string
  saves_m: string
  corners_y: string
  corners_m: string
  offsides_y: string
  offsides_m: string
  winner_override: '' | 'y' | 'm' | 'draw'
  decided_by: string
  note: string
  is_spotlight: boolean
  is_legacy?: boolean
}
type EventForm = { minute_raw: string; team: Team; event_type: EventType; player_name: string; assist_name: string; note: string }
type PlayerStat = { name: string; goals: number; assists: number; total: number; mvps: number }
type MetricSet = { players: PlayerStat[]; goalMinutes: number[]; yellows: number; reds: number; missedPenalties: number; mvpLeaders: PlayerStat[]; goalTotal: number; avgMinute: number; lateGoals: number }

const fallbackArchive: MatchRecord[] = [
  { id: 'legacy-2025-1', season_year: 2025, match_number: 1, title: 'Ulusal Egemenlik ve Çocuk Bayramı', match_date: '2025-04-23', score_y: null, score_m: null, winner: 'draw', decided_by: 'cancelled', is_legacy: true, is_spotlight: false, note: 'Maç kapandı' },
  { id: 'legacy-2025-2', season_year: 2025, match_number: 2, title: 'İşçi & Dayanışma Bayramı', match_date: '2025-05-01', score_y: 6, score_m: 5, winner: 'y', decided_by: 'regular', is_legacy: true, is_spotlight: false, note: null },
  { id: 'legacy-2025-3', season_year: 2025, match_number: 3, title: "Atatürk'ü Anma & Gençlik Bayramı", match_date: '2025-05-19', score_y: 2, score_m: 4, winner: 'm', decided_by: 'regular', is_legacy: true, is_spotlight: false, note: null },
  { id: 'legacy-2025-4', season_year: 2025, match_number: 4, title: 'Zafer Bayramı', match_date: '2025-08-30', score_y: 2, score_m: 3, winner: 'm', decided_by: 'regular', is_legacy: true, is_spotlight: false, note: null },
  { id: 'legacy-2025-5', season_year: 2025, match_number: 5, title: 'Cumhuriyet Bayramı', match_date: '2025-10-29', score_y: 3, score_m: 3, winner: 'y', decided_by: 'penalties', is_legacy: true, is_spotlight: false, note: 'Penaltıyla cekirgeyagiz' },
  { id: 'legacy-2025-6', season_year: 2025, match_number: 6, title: "Atatürk'ü Anma Günü", match_date: '2025-11-10', score_y: 3, score_m: 2, winner: 'y', decided_by: 'regular', is_legacy: true, is_spotlight: false, note: null },
  { id: 'legacy-2025-7', season_year: 2025, match_number: 7, title: 'Yılsonu Büyük Finali', match_date: '2025-12-31', score_y: 0, score_m: 7, winner: 'm', decided_by: 'regular', is_legacy: true, is_spotlight: false, note: null },
]

const fallbackSpotlight: MatchRecord = {
  id: 'spotlight-2026', season_year: 2026, match_number: 13, title: 'Yılın Son Finali', match_date: '2026-12-31',
  score_y: 5, score_m: 4, winner: 'y', decided_by: 'regular', is_legacy: false, is_spotlight: true, note: null,
}

const fallbackSquads: Squad[] = [
  { team_key: 'y', display_name: 'cekirgeyagiz', formation: '3-4-3', playstyle: 'Hızlı Kontratak', image_url: '/squads/cekirgeyagiz.jpg' },
  { team_key: 'm', display_name: 'muratspsp', formation: '4-1-2-3', playstyle: 'Hızlı Kontratak', image_url: '/squads/muratspsp.jpg' },
]

// 2026 arşivi ve olayları eski HTML verisinden türetilir; Supabase verisi yüklüyse kayıtlı olaylar kullanılır.
const legacyEvents = legacy2026Events.map((event) => ({
  match: event.match_number,
  minute: event.minute_sort,
  minute_raw: event.minute_raw,
  team: event.team,
  player: event.player_name,
  assist: event.assist_name ?? undefined,
  type: event.event_type,
  note: event.note,
}))
const minuteLabels = ["1–15'", "16–30'", "31–45'", "46–60'", "61–75'", "76'+"]
const eventLabels: Record<EventType, string> = {
  goal: 'Gol', penalty_goal: 'Penaltı golü', own_goal: 'Kendi kalesine',
  penalty_miss: 'Penaltı kaçtı', yellow_card: 'Sarı kart', red_card: 'Kırmızı kart',
}

function minuteValue(raw: string) {
  const parts = raw.match(/\d+/g)?.map(Number) ?? [0]
  return parts[0] + (parts[1] ?? 0)
}

function getBucket(minute: number) {
  if (minute <= 15) return 0
  if (minute <= 30) return 1
  if (minute <= 45) return 2
  if (minute <= 60) return 3
  if (minute <= 75) return 4
  return 5
}

const LEGACY_PLAYER_ALIASES: Record<string, string> = {
  'Park Ji Sung': 'Park Ji-Sung',
  'Eric Cantona': 'Cantona',
  'Bojan': 'Bojan Krkic',
  'Mac Allister': 'Alexis Mac Allister',
}

const EMAIL_NICK_MAP: Record<string, string> = {
  'veliozcan828@gmail.com': 'muratspsp',
  'yagizefeozturk7@gmail.com': 'cekirgeyagiz',
}
function displayNick(email?: string) {
  if (!email) return 'Tarihi Finaller'
  const lower = email.toLowerCase().trim()
  return EMAIL_NICK_MAP[lower] ?? (email.split('@')[0] || 'Tarihi Finaller')
}

function normalizePlayerName(name: string, legacy: boolean) {
  const trimmed = name.trim()
  return legacy ? (LEGACY_PLAYER_ALIASES[trimmed] ?? trimmed) : trimmed
}

function calcPossession(passesY?: number | null, passesM?: number | null): { y: number; m: number } | null {
  if (passesY == null || passesM == null) return null
  if (!Number.isFinite(passesY) || !Number.isFinite(passesM) || passesY < 0 || passesM < 0) return null
  const total = passesY + passesM
  if (total <= 0) return null
  const y = Math.round((passesY / total) * 100)
  return { y, m: 100 - y }
}

function calculateMetrics(events: EventRecord[], legacy = false): MetricSet {
  const map = new Map<string, PlayerStat>()
  const minuteCounts = [0, 0, 0, 0, 0, 0]
  const perMatch = new Map<string, Map<string, { goals: number; assists: number }>>()
  let yellows = 0, reds = 0, missedPenalties = 0, goalTotal = 0, minuteSum = 0, lateGoals = 0
  const getPlayer = (name: string) => {
    const existing = map.get(name) ?? { name, goals: 0, assists: 0, total: 0, mvps: 0 }
    map.set(name, existing)
    return existing
  }
  for (const [index, event] of events.entries()) {
    const type = event.event_type
    const isGoal = type === 'goal' || type === 'penalty_goal' || type === 'own_goal'
    if (type === 'yellow_card') yellows += 1
    if (type === 'red_card') reds += 1
    if (type === 'penalty_miss') missedPenalties += 1
    if (!isGoal) continue
    goalTotal += 1
    minuteSum += event.minute_sort
    if (event.minute_sort >= 76) lateGoals += 1
    const baseMinute = parseInt(event.minute_raw, 10) || event.minute_sort
    minuteCounts[getBucket(baseMinute)] += 1
    if (type === 'own_goal' || event.player_name === 'Kendi Kalesine Gol' || !event.player_name.trim()) continue
    const cleanPlayer = normalizePlayerName(event.player_name, legacy)
    const cleanAssist = event.assist_name ? normalizePlayerName(event.assist_name, legacy) : ''
    const player = getPlayer(cleanPlayer)
    player.goals += 1
    if (!legacy && cleanAssist) getPlayer(cleanAssist).assists += 1
    const matchKey = event.match_id ?? `legacy-${index}`
    if (!perMatch.has(matchKey)) perMatch.set(matchKey, new Map())
    const contribution = perMatch.get(matchKey)!
    const scorer = contribution.get(event.player_name) ?? { goals: 0, assists: 0 }
    scorer.goals += 1
    contribution.set(event.player_name, scorer)
    if (!legacy && event.assist_name?.trim()) {
      const assister = contribution.get(event.assist_name) ?? { goals: 0, assists: 0 }
      assister.assists += 1
      contribution.set(event.assist_name, assister)
    }
  }
  if (legacy) {
    // Kısmi eski arşiv görünümü yalnızca oyuncu sıralaması ve dakika dağılımını öne çıkarır.
    const assists = new Map<string, number>()
    for (const event of events) if ((event.event_type === 'goal' || event.event_type === 'penalty_goal') && event.assist_name) {
      const aName = normalizePlayerName(event.assist_name, true)
      assists.set(aName, (assists.get(aName) ?? 0) + 1)
    }
    for (const [name, count] of assists) getPlayer(name).assists = count
  } else {
    for (const contributions of perMatch.values()) {
      const rows = [...contributions.entries()].map(([name, val]) => ({ name, val, total: val.goals + val.assists }))
      const best = Math.max(...rows.map((row) => row.total), 0)
      if (best > 0) for (const row of rows) if (row.total === best) getPlayer(row.name).mvps += 1
    }
  }
  const players = [...map.values()].map((p) => ({ ...p, total: p.goals + p.assists })).sort((a, b) => b.goals - a.goals || b.total - a.total || a.name.localeCompare(b.name))
  const mvpLeaders = [...players].sort((a, b) => b.mvps - a.mvps || b.total - a.total).filter((p) => p.mvps > 0)
  const avgMinute = goalTotal > 0 ? Math.round(minuteSum / goalTotal) : 0
  return { players, goalMinutes: minuteCounts, yellows, reds, missedPenalties, mvpLeaders, goalTotal, avgMinute, lateGoals }
}

const legacyMetricEvents: EventRecord[] = legacyEvents.map((event, index) => ({
  id: `old-2026-${index}`, match_id: `legacy-2026-${event.match}`, minute_raw: event.minute_raw, minute_sort: event.minute,
  team: event.team, event_type: event.type, player_name: event.player, assist_name: event.assist ?? null, note: event.note,
}))

const emptyMatchForm = (nextNumber = 1): MatchForm => ({
  season_year: '2027', match_number: String(nextNumber), title: '', match_date: '', score_y: '', score_m: '', passes_y: '', passes_m: '', lineup_y_url: '', lineup_m_url: '', shots_y: '', shots_m: '', shots_on_y: '', shots_on_m: '', saves_y: '', saves_m: '', corners_y: '', corners_m: '', offsides_y: '', offsides_m: '',
  winner_override: '', decided_by: 'regular', note: '', is_spotlight: false,
})

const emptyNewsDraft = (): NewsDraft => ({ title: '', category: 'Maç Günü', excerpt: '', body: '', image_url: null })

function mergeArchive(databaseMatches: MatchRecord[]) {
  const y2025 = databaseMatches.filter((match) => match.season_year === 2025)
  const archive = fallbackArchive.map((fallback) => {
    const found = y2025.find((match) => match.match_number === fallback.match_number)
    return found ? { ...fallback, ...found } : fallback
  })
  const databaseSpotlight = databaseMatches.find((match) => match.is_spotlight)
  const spotlight = databaseSpotlight ?? fallbackSpotlight
  return [...archive, spotlight]
}

function mergeSeason2026(databaseMatches: MatchRecord[]) {
  const storedMatches = databaseMatches.filter((match) => match.season_year === 2026)
  const archive = legacy2026Matches.map((fallback) => {
    const stored = storedMatches.find((match) => match.match_number === fallback.match_number)
    if (stored) return stored
    if (fallback.match_number === 13) return fallbackSpotlight
    return {
      ...fallback,
      id: `legacy-2026-${fallback.match_number}`,
      season_year: 2026,
      is_legacy: true,
      is_spotlight: false,
      note: null,
    } satisfies MatchRecord
  })
  const knownNumbers = new Set(legacy2026Matches.map((match) => match.match_number))
  const extras = storedMatches.filter((match) => !knownNumbers.has(match.match_number))
  return [...archive, ...extras].sort((a, b) => a.match_number - b.match_number)
}

function App() {
  const configured = Boolean(supabase)
  const [connection, setConnection] = useState<'offline' | 'checking' | 'connected' | 'error'>(configured ? 'checking' : 'offline')
  const [connectionMessage, setConnectionMessage] = useState(configured ? '' : supabaseConfigMessage)
  const [user, setUser] = useState<User | null>(null)
  const [userRole, setUserRole] = useState<AccessRole | null>(null)
  const [seasonRecords, setSeasonRecords] = useState<SeasonRecord[]>([])
  const [activeSection, setActiveSection] = useState('arena')
  const [menuOpen, setMenuOpen] = useState(false)
  const [dbMatches, setDbMatches] = useState<MatchRecord[]>([])
  const [events, setEvents] = useState<EventRecord[]>([])
  const [squads, setSquads] = useState<Squad[]>(fallbackSquads)
  const [newsItems, setNewsItems] = useState<NewsRecord[]>([])
  const [modal, setModal] = useState<ModalType>(null)
  const [toast, setToast] = useState('')
  const [statsTab, setStatsTab] = useState<'new' | 'legacy'>('new')
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00', status: '' })
  const [selectedSquad, setSelectedSquad] = useState<Squad>(fallbackSquads[0])
  const [squadDraft, setSquadDraft] = useState<Squad>(fallbackSquads[0])
  const [matchForm, setMatchForm] = useState<MatchForm>(emptyMatchForm())
  const [bulkText, setBulkText] = useState('')
  const [eventForm, setEventForm] = useState<EventForm>({ minute_raw: '', team: 'y', event_type: 'goal', player_name: '', assist_name: '', note: '' })
  const [eventDrafts, setEventDrafts] = useState<EventRecord[]>([])
  const [newsDraft, setNewsDraft] = useState<NewsDraft>(emptyNewsDraft())
  const [editingNews, setEditingNews] = useState<NewsRecord | null>(null)
  const [selectedNews, setSelectedNews] = useState<NewsRecord | null>(null)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [reporterEmail, setReporterEmail] = useState('')
  const [reporterPassword, setReporterPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<MatchRecord | null>(null)
  const [detailMatch, setDetailMatch] = useState<MatchRecord | null>(null)
  const [detailTab, setDetailTab] = useState<'events' | 'stats' | 'standings'>('events')
  useEffect(() => { if (modal === 'match-detail') setDetailTab('events') }, [modal, detailMatch?.id])
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'y' | 'm' | 'note'>('all')
  const [statsQuery, setStatsQuery] = useState('')
  const [statsTeam, setStatsTeam] = useState<'all' | Team>('all')

  const [hash, setHash] = useState(window.location.hash)
  const [newsCategory, setNewsCategory] = useState('')
  const [yearFilter, setYearFilter] = useState(0)
  useEffect(() => {
    const onHash = () => { setHash(window.location.hash); setMenuOpen(false) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const page = hash === '#finaller' ? 'finaller' : hash === '#siradaki' ? 'siradaki' : hash === '#yonetim' && userRole === 'admin' ? 'yonetim' : 'home'
  useEffect(() => {
    if (page !== 'home') window.scrollTo(0, 0)
    else if (hash.length > 1) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [page, hash])

  const displayMatches = useMemo(() => mergeArchive(dbMatches), [dbMatches])
  const season2026Matches = useMemo(() => mergeSeason2026(dbMatches), [dbMatches])
  const archiveMatches = useMemo(() => displayMatches.filter((match) => match.season_year === 2025).sort((a, b) => a.match_number - b.match_number), [displayMatches])
  const filteredArchive = useMemo(() => {
    if (archiveFilter === 'y') return archiveMatches.filter((m) => m.winner === 'y')
    if (archiveFilter === 'm') return archiveMatches.filter((m) => m.winner === 'm')
    if (archiveFilter === 'note') return archiveMatches.filter((m) => Boolean(m.note))
    return archiveMatches
  }, [archiveMatches, archiveFilter])
  const spotlight = displayMatches.find((match) => match.is_spotlight) ?? fallbackSpotlight
  const newerEvents = useMemo(() => events.filter((event) => dbMatches.some((match) => match.id === event.match_id && match.season_year === 2027)), [events, dbMatches])
  const filteredNewEvents = useMemo(() => statsTeam === 'all' ? newerEvents : newerEvents.filter((event) => event.team === statsTeam), [newerEvents, statsTeam])
  const databaseLegacy2026Matches = useMemo(() => dbMatches.filter((match) => match.season_year === 2026 && match.is_legacy), [dbMatches])
  const legacy2026StatsEvents = useMemo(() => {
    const storedIds = new Set(databaseLegacy2026Matches.map((match) => match.id))
    const storedEvents = events.filter((event) => event.match_id && storedIds.has(event.match_id))
    const storedNumbers = new Set(databaseLegacy2026Matches.map((match) => match.match_number))
    const fallbackEvents = legacyMetricEvents.filter((event) => {
      const matchNumber = Number(event.match_id?.split('-').at(-1))
      return !storedNumbers.has(matchNumber)
    })
    return [...storedEvents, ...fallbackEvents]
  }, [databaseLegacy2026Matches, events])
  const filteredLegacyEvents = useMemo(() => statsTeam === 'all' ? legacy2026StatsEvents : legacy2026StatsEvents.filter((event) => event.team === statsTeam), [legacy2026StatsEvents, statsTeam])
  const metrics = useMemo(() => calculateMetrics(filteredNewEvents), [filteredNewEvents])
  const newSeasonPossession = useMemo(() => {
    const valid = dbMatches.filter((m) => m.season_year === 2027 && !m.is_legacy && m.passes_y != null && m.passes_m != null && (m.passes_y + m.passes_m) > 0)
    if (!valid.length) return null
    const totalY = valid.reduce((sum, m) => sum + (m.passes_y ?? 0), 0)
    const totalM = valid.reduce((sum, m) => sum + (m.passes_m ?? 0), 0)
    const pct = calcPossession(totalY, totalM)
    return pct ? { ...pct, matchCount: valid.length } : null
  }, [dbMatches])
  const newSeasonTeamStats = useMemo(() => {
    const valid = dbMatches.filter((m) => m.season_year === 2027 && !m.is_legacy)
    const sumPair = (ky: keyof MatchRecord, km: keyof MatchRecord) => {
      const withData = valid.filter((m) => m[ky] != null && m[km] != null)
      if (!withData.length) return null
      return {
        y: withData.reduce((acc, m) => acc + Number(m[ky] ?? 0), 0),
        m: withData.reduce((acc, m) => acc + Number(m[km] ?? 0), 0),
        count: withData.length,
      }
    }
    const rows: Array<{ label: string; y: number; m: number }> = []
    const add = (label: string, ky: keyof MatchRecord, km: keyof MatchRecord) => {
      const p = sumPair(ky, km)
      if (p) rows.push({ label, y: p.y, m: p.m })
    }
    add('Şutlar', 'shots_y', 'shots_m')
    add('İsabetli Şutlar', 'shots_on_y', 'shots_on_m')
    add('Kaleci Kurtarışı', 'saves_y', 'saves_m')
    add('Korner', 'corners_y', 'corners_m')
    add('Ofsayt', 'offsides_y', 'offsides_m')
    return rows
  }, [dbMatches])
  const legacyMetrics = useMemo(() => calculateMetrics(filteredLegacyEvents, true), [filteredLegacyEvents])
  const detailEvents = useMemo(() => {
    if (!detailMatch) return []
    const stored = events.filter((event) => event.match_id === detailMatch.id)
    if (stored.length || dbMatches.some((match) => match.id === detailMatch.id)) return stored.sort((a, b) => a.minute_sort - b.minute_sort)
    return legacyMetricEvents.filter((event) => event.match_id === `legacy-2026-${detailMatch.match_number}`).sort((a, b) => a.minute_sort - b.minute_sort)
  }, [detailMatch, dbMatches, events])

  const allFinals = [...archiveMatches, ...season2026Matches, ...dbMatches.filter((match) => match.season_year >= 2027)]
    .sort((a, b) => b.match_date.localeCompare(a.match_date))
  const finalYears = [...new Set([2027, ...allFinals.map((match) => match.season_year)])].sort((a, b) => b - a)
  const shownFinals = yearFilter ? allFinals.filter((match) => match.season_year === yearFilter) : allFinals

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  async function loadData() {
    if (!supabase) {
      setConnection('offline')
      setConnectionMessage(supabaseConfigMessage || 'Supabase ayarları bulunamadı.')
      return
    }
    setConnection('checking')
    setConnectionMessage('')
    try {
      const [seasonResult, matchResult, eventResult, squadResult, newsResult] = await Promise.all([
        supabase.from('seasons').select('*').order('year', { ascending: true }),
        supabase.from('matches').select('*').order('match_date', { ascending: false }),
        supabase.from('match_events').select('*').order('minute_sort', { ascending: true }),
        supabase.from('squads').select('*'),
        supabase.from('news').select('*').order('published_at', { ascending: false, nullsFirst: false }).order('updated_at', { ascending: false }),
      ])
      const queryErrors = [
        ['seasons', seasonResult.error],
        ['matches', matchResult.error],
        ['match_events', eventResult.error],
        ['squads', squadResult.error],
        ['news', newsResult.error],
      ] as const
      const failedQueries = queryErrors.flatMap(([table, error]) => error ? [`${table}: ${error.message}`] : [])
      if (failedQueries.length) {
        setConnectionMessage(failedQueries.join(' · '))
        setConnection('error')
        return
      }
      setSeasonRecords((seasonResult.data ?? []) as SeasonRecord[])
      setDbMatches((matchResult.data ?? []) as MatchRecord[])
      setEvents((eventResult.data ?? []) as EventRecord[])
      const storedSquads = (squadResult.data ?? []) as Squad[]
      setSquads(fallbackSquads.map((fallback) => storedSquads.find((squad) => squad.team_key === fallback.team_key) ?? fallback))
      setNewsItems((newsResult.data ?? []) as NewsRecord[])
      setConnectionMessage('')
      setConnection('connected')
    } catch (error) {
      setConnectionMessage(error instanceof Error ? error.message : 'Sunucuya ulaşılamadı.')
      setConnection('error')
    }
  }

  useEffect(() => { void loadData() }, [])
  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let refreshTimer: number | undefined
    const queueRefresh = () => {
      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => { void loadData() }, 250)
    }
    const channel = client
      .channel('tarihi-finaller-live-archive')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, queueRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'match_events' }, queueRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, queueRefresh)
      .subscribe()
    return () => {
      window.clearTimeout(refreshTimer)
      void client.removeChannel(channel)
    }
  }, [])
  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) setUser(data.session?.user ?? null) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session) setUserRole(null)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  useEffect(() => {
    if (!supabase || !user) { setUserRole(null); return }
    const client = supabase
    let active = true
    client.from('user_roles').select('role').eq('user_id', user.id).maybeSingle().then(({ data, error }) => {
      if (!active) return
      setUserRole(error ? null : data?.role === 'admin' || data?.role === 'reporter' ? data.role : null)
    })
    return () => { active = false }
  }, [user?.id])
  useEffect(() => {
    const sectionIds = ['arena', 'haberler', 'sezonlar', 'kadrolar', 'istatistikler', ...(userRole === 'admin' ? ['yonetim'] : [])]
    const elements = sectionIds.map((id) => document.getElementById(id)).filter((element): element is HTMLElement => Boolean(element))
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { rootMargin: '-22% 0px -62% 0px', threshold: [0, .15, .35, .6] })
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [userRole])
  useEffect(() => {
    const target = new Date(2026, 11, 31, 20, 0, 0).getTime()
    const tick = () => {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
      const finalDay = new Date(2026, 11, 31).getTime()
      const diff = target - now.getTime()
      if (today === finalDay) { setCountdown((prev) => ({ ...prev, status: 'FİNAL GÜNÜ' })); return }
      if (today > finalDay) { setCountdown((prev) => ({ ...prev, status: 'SKOR BEKLENİYOR' })); return }
      setCountdown({
        days: String(Math.floor(diff / 86_400_000)).padStart(2, '0'),
        hours: String(Math.floor((diff % 86_400_000) / 3_600_000)).padStart(2, '0'),
        minutes: String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, '0'),
        seconds: String(Math.floor((diff % 60_000) / 1_000)).padStart(2, '0'), status: '',
      })
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('modal-open', Boolean(modal || deleteTarget))
    if (!modal && !deleteTarget) return () => document.body.classList.remove('modal-open')
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModal(null)
        setDeleteTarget(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('modal-open')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [modal, deleteTarget])

  function openCreateMatch() {
    const nextFinal = upcoming2027Finals.find((f) => !dbMatches.some((m) => m.season_year === 2027 && (m.title.toLocaleLowerCase('tr-TR').trim() === f.title.toLocaleLowerCase('tr-TR').trim() || m.match_date.slice(0, 10) === f.match_date))) ?? upcoming2027Finals[0]
    setMatchForm({ ...emptyMatchForm(nextFinal.match_number), season_year: '2027', match_number: String(nextFinal.match_number), title: nextFinal.title, match_date: nextFinal.match_date })
    setBulkText('')
    setEventDrafts([])
    setEventForm({ minute_raw: '', team: 'y', event_type: 'goal', player_name: '', assist_name: '', note: '' })
    setModal('match')
  }

  function openEditMatch(match: MatchRecord) {
    const recordEvents = events.filter((event) => event.match_id === match.id)
    setMatchForm({
      id: match.id, season_year: String(match.season_year), match_number: String(match.match_number), title: match.title,
      match_date: match.match_date, score_y: match.score_y == null ? '' : String(match.score_y), score_m: match.score_m == null ? '' : String(match.score_m), passes_y: match.passes_y == null ? '' : String(match.passes_y), passes_m: match.passes_m == null ? '' : String(match.passes_m), lineup_y_url: match.lineup_y_url ?? '', lineup_m_url: match.lineup_m_url ?? '', shots_y: match.shots_y == null ? '' : String(match.shots_y), shots_m: match.shots_m == null ? '' : String(match.shots_m), shots_on_y: match.shots_on_y == null ? '' : String(match.shots_on_y), shots_on_m: match.shots_on_m == null ? '' : String(match.shots_on_m), saves_y: match.saves_y == null ? '' : String(match.saves_y), saves_m: match.saves_m == null ? '' : String(match.saves_m), corners_y: match.corners_y == null ? '' : String(match.corners_y), corners_m: match.corners_m == null ? '' : String(match.corners_m), offsides_y: match.offsides_y == null ? '' : String(match.offsides_y), offsides_m: match.offsides_m == null ? '' : String(match.offsides_m),
      winner_override: match.decided_by === 'penalties' && match.winner ? match.winner : '',
      decided_by: match.decided_by ?? 'regular', note: match.note ?? '', is_spotlight: match.is_spotlight, is_legacy: match.is_legacy,
    })
    setEventDrafts(recordEvents)
    setModal('match')
  }

  async function saveMatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !user || userRole !== 'admin') { notify('Maç kaydı yalnızca yönetici hesabıyla yapılabilir.'); return }
    setBusy(true)
    try {
      const year = Number(matchForm.season_year)
      const { data: season } = await supabase.from('seasons').select('year').eq('year', year).maybeSingle()
      if (!season) {
        const { error: seasonError } = await supabase.from('seasons').insert({ year, title: `${year} Sezonu`, champion: null, champion_reason: null, status: year <= 2026 ? 'completed' : 'active', show_match_list: year !== 2026, notes: null })
        if (seasonError) throw seasonError
      }
      const scoreY = matchForm.score_y === '' ? null : Number(matchForm.score_y)
      const scoreM = matchForm.score_m === '' ? null : Number(matchForm.score_m)
      const passesY = matchForm.passes_y === '' ? null : Math.max(0, Math.round(Number(matchForm.passes_y)))
      const passesM = matchForm.passes_m === '' ? null : Math.max(0, Math.round(Number(matchForm.passes_m)))
      const optInt = (v: string) => v === '' ? null : Math.max(0, Math.round(Number(v)))
      const winner = matchForm.decided_by === 'cancelled'
        ? null
        : matchForm.decided_by === 'penalties' && matchForm.winner_override
          ? matchForm.winner_override
          : scoreY == null || scoreM == null
            ? null
            : scoreY > scoreM ? 'y' : scoreM > scoreY ? 'm' : 'draw'
      const payload = {
        season_year: year, match_number: Number(matchForm.match_number), title: matchForm.title.trim(), match_date: matchForm.match_date,
        score_y: scoreY, score_m: scoreM, passes_y: passesY, passes_m: passesM, lineup_y_url: matchForm.lineup_y_url.trim() || null, lineup_m_url: matchForm.lineup_m_url.trim() || null, shots_y: optInt(matchForm.shots_y), shots_m: optInt(matchForm.shots_m), shots_on_y: optInt(matchForm.shots_on_y), shots_on_m: optInt(matchForm.shots_on_m), saves_y: optInt(matchForm.saves_y), saves_m: optInt(matchForm.saves_m), corners_y: optInt(matchForm.corners_y), corners_m: optInt(matchForm.corners_m), offsides_y: optInt(matchForm.offsides_y), offsides_m: optInt(matchForm.offsides_m), winner, decided_by: matchForm.decided_by || null,
        is_legacy: matchForm.is_legacy ?? false, is_spotlight: matchForm.is_spotlight, note: matchForm.note.trim() || null,
      }
      if (payload.is_spotlight) {
        let clearPrevious = supabase.from('matches').update({ is_spotlight: false }).eq('is_spotlight', true)
        if (matchForm.id) clearPrevious = clearPrevious.neq('id', matchForm.id)
        const { error: spotlightError } = await clearPrevious
        if (spotlightError) throw spotlightError
      }
      let savedId = matchForm.id
      if (savedId) {
        const { error } = await supabase.from('matches').update(payload).eq('id', savedId)
        if (error) throw error
      } else {
        const { data, error } = await supabase.from('matches').insert(payload).select('id').single()
        if (error) throw error
        savedId = data.id
      }
      const { data: oldEvents, error: oldError } = await supabase.from('match_events').select('id').eq('match_id', savedId!)
      if (oldError) throw oldError
      const eventRows = [...eventDrafts].sort((a, b) => a.minute_sort - b.minute_sort).map(({ id: _id, created_at: _created, ...item }: EventRecord & { created_at?: string }) => ({
        ...item, match_id: savedId, player_name: item.player_name.trim(), assist_name: item.assist_name?.trim() || null, note: item.note?.trim() || null,
      }))
      if (eventRows.length) {
        const { error: eventsError } = await supabase.from('match_events').insert(eventRows)
        if (eventsError) throw eventsError
      }
      if (oldEvents.length) {
        const { error: removeError } = await supabase.from('match_events').delete().in('id', oldEvents.map((item) => item.id))
        if (removeError) throw removeError
      }
      await loadData()
      setModal(null)
      notify(matchForm.id ? 'Maç kaydı güncellendi.' : 'Maç arşive eklendi.')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Kayıt sırasında bağlantı hatası oluştu.')
    } finally { setBusy(false) }
  }

  async function deleteMatch() {
    if (!supabase || !user || userRole !== 'admin' || !deleteTarget) return
    setBusy(true)
    const { error } = await supabase.from('matches').delete().eq('id', deleteTarget.id)
    if (error) notify(error.message)
    else { await loadData(); notify('Maç arşivden silindi.') }
    setDeleteTarget(null)
    setBusy(false)
  }

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword })
    if (error || !data.user) {
      notify('Giriş yapılamadı. E-posta ve şifreyi kontrol edin.')
    } else {
      const { data: roleRecord, error: roleError } = await supabase.from('user_roles').select('role').eq('user_id', data.user.id).maybeSingle()
      if (roleError) {
        await supabase.auth.signOut()
        notify(`Yetki okunamadı: ${roleError.message}`)
      } else if (roleRecord?.role !== 'admin' && roleRecord?.role !== 'reporter') {
        await supabase.auth.signOut()
        notify('Bu hesapta haberci veya yönetici rolü yok.')
      } else {
        setUserRole(roleRecord.role)
        setModal(null)
        setAuthPassword('')
        notify(roleRecord.role === 'admin' ? 'Yönetici oturumu açıldı.' : 'Haberci oturumu açıldı.')
      }
    }
    setBusy(false)
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    notify('Yetkili oturumu kapatıldı.')
  }

  function openCreateNews() {
    setEditingNews(null)
    setNewsDraft(emptyNewsDraft())
    setModal('news-edit')
  }

  function openEditNews(item: NewsRecord) {
    setEditingNews(item)
    setNewsDraft({ title: item.title, category: item.category, excerpt: item.excerpt, body: item.body, image_url: item.image_url ?? null })
    setModal('news-edit')
  }

  function openNews(item: NewsRecord) {
    setSelectedNews(item)
    setModal('news-detail')
  }

  async function uploadMatchLineup(team: 'y' | 'm', file?: File) {
    if (!file || !supabase || !user || userRole !== 'admin') return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      notify('JPG, PNG veya WEBP seçin (en fazla 5 MB).')
      return
    }
    setBusy(true)
    const ext = file.type.split('/')[1]
    const path = `${matchForm.season_year}/${team}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('lineups').upload(path, file)
    setBusy(false)
    if (error) { notify(`İlk 11 yüklenemedi: ${error.message}`); return }
    const url = supabase.storage.from('lineups').getPublicUrl(path).data.publicUrl
    setMatchForm((prev) => team === 'y' ? { ...prev, lineup_y_url: url } : { ...prev, lineup_m_url: url })
    notify(`${team === 'y' ? 'cekirgeyagiz' : 'muratspsp'} ilk 11 yüklendi.`)
  }

  async function uploadNewsPhoto(file?: File) {
    if (!file || !supabase || !user || !userRole) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { notify('JPG, PNG veya WEBP seçin (en fazla 5 MB).'); return }
    setBusy(true)
    const path = `${user.id}/${Date.now()}.${file.type.split('/')[1]}`
    const { error } = await supabase.storage.from('news').upload(path, file)
    setBusy(false)
    if (error) { notify(`Fotoğraf yüklenemedi: ${error.message}`); return }
    const url = supabase.storage.from('news').getPublicUrl(path).data.publicUrl
    setNewsDraft((draft) => ({ ...draft, image_url: url }))
  }

  async function saveNews(status: NewsStatus) {
    if (!supabase || !user || !userRole) { notify('Haber yayınlamak için yetkili hesabınızla giriş yapın.'); return }
    const title = newsDraft.title.trim()
    const category = newsDraft.category.trim()
    const excerpt = newsDraft.excerpt.trim()
    const body = newsDraft.body.trim()
    if (title.length < 4 || title.length > 140 || category.length < 2 || category.length > 32 || excerpt.length < 12 || excerpt.length > 260 || body.length < 30 || body.length > 20000) {
      notify('Başlık, kategori, özet ve haber metninin uzunluklarını kontrol edin.')
      return
    }
    setBusy(true)
    const payload = {
      author_id: editingNews?.author_id ?? user.id,
      author_name: editingNews?.author_name ?? displayNick(user.email),
      title, category, excerpt, body, status,
      ...(newsDraft.image_url || editingNews?.image_url ? { image_url: newsDraft.image_url ?? null } : {}),
      published_at: status === 'published' ? (editingNews?.published_at ?? new Date().toISOString()) : null,
    }
    const result = editingNews
      ? await supabase.from('news').update(payload).eq('id', editingNews.id)
      : await supabase.from('news').insert(payload)
    setBusy(false)
    if (result.error) { notify(`Haber kaydedilemedi: ${result.error.message}`); return }
    await loadData()
    setModal(null)
    notify(status === 'published' ? 'Haber yayınlandı.' : 'Taslak kaydedildi.')
  }

  async function deleteNews(item: NewsRecord) {
    if (!supabase || !userRole || (userRole === 'reporter' && item.author_id !== user?.id)) return
    setBusy(true)
    const { error } = await supabase.from('news').delete().eq('id', item.id)
    setBusy(false)
    if (error) { notify(`Haber silinemedi: ${error.message}`); return }
    await loadData()
    setModal(null)
    notify('Haber silindi.')
  }

  async function updateReporterRole(action: 'assign_reporter_by_email' | 'remove_reporter_by_email') {
    if (!supabase || userRole !== 'admin') return
    const email = reporterEmail.trim().toLowerCase()
    if (!email) { notify('Hesabın e-posta adresini yazın.'); return }
    setBusy(true)
    const { error } = await supabase.rpc(action, { target_email: email })
    setBusy(false)
    if (error) { notify(`Rol güncellenemedi: ${error.message}`); return }
    notify(action === 'assign_reporter_by_email' ? `${email} haberci olarak atandı.` : `${email} haberci yetkisi kaldırıldı.`)
    setReporterEmail('')
  }

  async function createReporterAccount() {
    if (!supabase || userRole !== 'admin') return
    const email = reporterEmail.trim().toLowerCase()
    if (!email || reporterPassword.length < 10) { notify('E-posta ve en az 10 karakterli ilk şifreyi girin.'); return }
    setBusy(true)
    try {
      const { error } = await supabase.functions.invoke('create-reporter', { body: { email, password: reporterPassword } })
      if (error) { notify(`Hesap açılamadı: ${error.message}`); return }
      setReporterEmail('')
      setReporterPassword('')
      notify(`${email} için haberci hesabı açıldı. İlk şifreyi kişiye güvenli şekilde iletin.`)
    } catch (error) {
      notify(error instanceof Error ? `Hesap açılamadı: ${error.message}` : 'Hesap açılırken bağlantı hatası oluştu.')
    } finally { setBusy(false) }
  }

  function editSquad(squad: Squad) {
    setSelectedSquad(squad)
    setSquadDraft({ ...squad })
    setModal('squad')
  }

  async function uploadSquadImage(file?: File) {
    if (!file || !supabase || !user || userRole !== 'admin') return
    setBusy(true)
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
    const path = `${squadDraft.team_key}/${Date.now()}-${safeName}`
    const { error } = await supabase.storage.from('squads').upload(path, file, { upsert: true, contentType: file.type })
    setBusy(false)
    if (error) { notify(`Görsel yüklenemedi: ${error.message}`); return }
    const { data } = supabase.storage.from('squads').getPublicUrl(path)
    setSquadDraft((prev) => ({ ...prev, image_url: data.publicUrl }))
    notify('Kadro görseli yüklendi. Değişikliği kaydetmek için Kaydet’e basın.')
  }

  async function saveSquad(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !user || userRole !== 'admin') return
    setBusy(true)
    const { error } = await supabase.from('squads').upsert(squadDraft, { onConflict: 'team_key' })
    setBusy(false)
    if (error) notify(error.message)
    else { await loadData(); setModal(null); notify('Kadro bilgileri güncellendi.') }
  }

  function exportJson() {
    const exportData = { exported_at: new Date().toISOString(), seasons: seasonRecords, matches: dbMatches, match_events: events, squads, news: newsItems }
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `tarihi-finaller-arsiv-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    notify('JSON yedeği indirildi.')
  }

  async function importJson(file?: File) {
    if (!file || !supabase || !user || userRole !== 'admin') return
    setBusy(true)
    try {
      const parsed = JSON.parse(await file.text()) as { seasons?: SeasonRecord[]; matches?: MatchRecord[]; match_events?: EventRecord[]; squads?: Squad[]; news?: NewsRecord[] }
      if (!Array.isArray(parsed.seasons) || !Array.isArray(parsed.matches) || !Array.isArray(parsed.match_events) || !Array.isArray(parsed.squads)) throw new Error('Yedek dosyasında seasons, matches, match_events ve squads dizileri bulunmalı.')
      if (parsed.seasons.length) { const { error } = await supabase.from('seasons').upsert(parsed.seasons, { onConflict: 'year' }); if (error) throw error }
      if (parsed.matches.length) { const { error } = await supabase.from('matches').upsert(parsed.matches); if (error) throw error }
      if (parsed.match_events.length) { const { error } = await supabase.from('match_events').upsert(parsed.match_events); if (error) throw error }
      if (parsed.squads.length) { const { error } = await supabase.from('squads').upsert(parsed.squads, { onConflict: 'team_key' }); if (error) throw error }
      if (parsed.news?.length) { const { error } = await supabase.from('news').upsert(parsed.news); if (error) throw error }
      await loadData()
      notify('JSON yedeği içe aktarıldı.')
    } catch (error) { notify(error instanceof Error ? error.message : 'JSON dosyası okunamadı.') }
    finally { setBusy(false) }
  }

  async function fillFromMatchText() {
    const raw = bulkText.trim()
    if (!raw) { notify('Önce maç metnini yapıştır.'); return }
    if (!supabase || !user || userRole !== 'admin') { notify('AI ayrıştırma için yönetici hesabıyla giriş yap.'); return }
    setBusy(true)
    try {
      const { data, error } = await supabase.functions.invoke('parse-match', { body: { text: raw } })
      if (error) throw new Error(error.message || 'AI bağlantısı kurulamadı.')
      if (data?.error) throw new Error(String(data.error))

      const rawEvents = Array.isArray(data?.events) ? data.events : []
      const allowedTypes: EventType[] = ['goal', 'penalty_goal', 'own_goal', 'penalty_miss', 'yellow_card', 'red_card']
      const parsedEvents: EventRecord[] = rawEvents.map((ev: Record<string, unknown>, idx: number) => {
        const minuteRaw = String(ev.minute_raw ?? '').trim() || "1'"
        const team: Team = ev.team === 'm' ? 'm' : 'y'
        const eventType: EventType = allowedTypes.includes(ev.event_type as EventType) ? (ev.event_type as EventType) : 'goal'
        const playerName = String(ev.player_name ?? '').trim() || 'Bilinmeyen Oyuncu'
        const assistName = ev.assist_name ? String(ev.assist_name).trim() || null : null
        const note = ev.note ? String(ev.note).trim() || null : null
        return {
          id: `draft-${Date.now()}-${idx}-${Math.random().toString(16).slice(2)}`,
          minute_raw: minuteRaw,
          minute_sort: minuteValue(minuteRaw),
          team,
          event_type: eventType,
          player_name: playerName,
          assist_name: assistName,
          note,
        }
      }).sort((a: EventRecord, b: EventRecord) => a.minute_sort - b.minute_sort)

      if (parsedEvents.length > 0) setEventDrafts(parsedEvents)
      setMatchForm((prev) => ({
        ...prev,
        score_y: data?.score_y != null ? String(data.score_y) : prev.score_y,
        score_m: data?.score_m != null ? String(data.score_m) : prev.score_m,
        passes_y: data?.passes_y != null ? String(data.passes_y) : prev.passes_y,
        passes_m: data?.passes_m != null ? String(data.passes_m) : prev.passes_m,
        shots_y: data?.shots_y != null ? String(data.shots_y) : prev.shots_y,
        shots_m: data?.shots_m != null ? String(data.shots_m) : prev.shots_m,
        shots_on_y: data?.shots_on_y != null ? String(data.shots_on_y) : prev.shots_on_y,
        shots_on_m: data?.shots_on_m != null ? String(data.shots_on_m) : prev.shots_on_m,
        saves_y: data?.saves_y != null ? String(data.saves_y) : prev.saves_y,
        saves_m: data?.saves_m != null ? String(data.saves_m) : prev.saves_m,
        corners_y: data?.corners_y != null ? String(data.corners_y) : prev.corners_y,
        corners_m: data?.corners_m != null ? String(data.corners_m) : prev.corners_m,
        offsides_y: data?.offsides_y != null ? String(data.offsides_y) : prev.offsides_y,
        offsides_m: data?.offsides_m != null ? String(data.offsides_m) : prev.offsides_m,
        decided_by: data?.decided_by ? String(data.decided_by) : prev.decided_by,
      }))
      const scoreInfo = data?.score_y != null && data?.score_m != null ? `${data.score_y}-${data.score_m} skor` : ''
      const evInfo = parsedEvents.length ? `${parsedEvents.length} olay` : ''
      notify(`AI aktardı: ${[scoreInfo, evInfo].filter(Boolean).join(', ') || 'veriler güncellendi'}. Kontrol edip kaydet.`)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'AI ayrıştırma hatası.')
    } finally {
      setBusy(false)
    }
  }

  function addEvent() {
    const minute = minuteValue(eventForm.minute_raw)
    if (!eventForm.minute_raw.trim() || minute < 1 || !eventForm.player_name.trim()) { notify('Olay için dakika ve oyuncu adı gerekli.'); return }
    const item: EventRecord = {
      id: `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`, minute_raw: eventForm.minute_raw.trim(), minute_sort: minute,
      team: eventForm.team, event_type: eventForm.event_type, player_name: eventForm.player_name.trim(),
      assist_name: eventForm.assist_name.trim() || null, note: eventForm.note.trim() || null,
    }
    setEventDrafts((prev) => [...prev, item].sort((a, b) => a.minute_sort - b.minute_sort))
    setEventForm({ minute_raw: '', team: eventForm.team, event_type: 'goal', player_name: '', assist_name: '', note: '' })
  }

  function syncScoreFromEvents() {
    let sy = 0
    let sm = 0
    for (const ev of eventDrafts) {
      if (ev.event_type === 'goal' || ev.event_type === 'penalty_goal') {
        if (ev.team === 'y') sy += 1
        else sm += 1
      } else if (ev.event_type === 'own_goal') {
        if (ev.team === 'y') sm += 1
        else sy += 1
      }
    }
    setMatchForm((prev) => ({ ...prev, score_y: String(sy), score_m: String(sm) }))
    notify(`Skor olaylardan hesaplandı: ${sy} — ${sm}`)
  }

  function squadImage(squad: Squad) {
    if (squad.image_url.startsWith('http') || squad.image_url.startsWith('/')) return squad.image_url
    if (supabase) return supabase.storage.from('squads').getPublicUrl(squad.image_url).data.publicUrl
    return `/squads/${squad.image_url}`
  }

  const spotlightComplete = spotlight.score_y !== null && spotlight.score_m !== null
  const spotlightWinner = spotlight.winner === 'y' ? 'CEKİRGEYAGİZ KAZANDI' : spotlight.winner === 'm' ? 'MURATSPSP KAZANDI' : 'BERABERE'

  return (
    <div className="app-shell">
      <div className="ambient ambient-cyan" />
      <div className="ambient ambient-red" />
      <div className="field-grid" />

      <header className="topbar">
        <a className="brand" href="#arena" aria-label="Tarihi Finaller ana sayfa">
          <span className="brand-mark" aria-hidden="true"><Trophy size={16} /></span>
          <span className="brand-name">TARİHİ <b>FİNALLER</b></span>
        </a>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Ana menü">
          <a className={page === 'home' && activeSection === 'arena' ? 'nav-current' : ''} aria-current={activeSection === 'arena' ? 'location' : undefined} href="#arena" onClick={() => setMenuOpen(false)}>Arena</a>
          <a className={page === 'home' && activeSection === 'haberler' ? 'nav-current' : ''} aria-current={activeSection === 'haberler' ? 'location' : undefined} href="#haberler" onClick={() => setMenuOpen(false)}>Haberler</a>
          <a className={page === 'home' && activeSection === 'sezonlar' ? 'nav-current' : ''} aria-current={activeSection === 'sezonlar' ? 'location' : undefined} href="#sezonlar" onClick={() => setMenuOpen(false)}>Sezonlar</a>
          <a className={page === 'home' && activeSection === 'kadrolar' ? 'nav-current' : ''} aria-current={activeSection === 'kadrolar' ? 'location' : undefined} href="#kadrolar" onClick={() => setMenuOpen(false)}>Kadrolar</a>
          <a className={page === 'home' && activeSection === 'istatistikler' ? 'nav-current' : ''} aria-current={activeSection === 'istatistikler' ? 'location' : undefined} href="#istatistikler" onClick={() => setMenuOpen(false)}>İstatistikler</a>
        <a className={page === 'siradaki' ? 'nav-current' : ''} href="#siradaki">Sıradaki</a>
        <a className={page === 'finaller' ? 'nav-current' : ''} href="#finaller">Tüm Finaller</a>
              {userRole === 'admin' && <a className={page === 'yonetim' ? 'nav-current' : ''} href="#yonetim">Yönetim</a>}
            </nav>
        <div className="nav-actions">
          <button
            type="button"
            className={`connection-pill ${connection}`}
            title={connection === 'error' ? `Supabase bağlantı hatası: ${connectionMessage}` : connection === 'offline' ? connectionMessage : connection === 'checking' ? 'Supabase bağlantısı kontrol ediliyor' : 'Supabase bağlantısı hazır. Yeniden kontrol etmek için tıkla.'}
            aria-label={connection === 'connected' ? 'Supabase bağlı. Yeniden kontrol et.' : connection === 'checking' ? 'Supabase bağlantısı kontrol ediliyor' : connection === 'error' ? `Supabase bağlantı hatası: ${connectionMessage}` : `Supabase ayarı gerekiyor: ${connectionMessage}`}
            onClick={() => {
              if (!supabase) {
                notify('Supabase URL ve anon key değerlerini .env.local dosyasına ekleyin.')
                return
              }
              if (connection === 'error' && connectionMessage) notify(connectionMessage)
              void loadData()
            }}
            disabled={connection === 'checking'}
          >
            {connection === 'connected' ? <><span className="connection-dot" /><span className="connection-label">BAĞLI</span></> : <><Cloud size={13} /><span className="connection-label">{connection === 'checking' ? 'KONTROL' : connection === 'error' ? 'BAĞLANTI YOK' : 'AYAR GEREKİYOR'}</span></>}
          </button>
          {userRole === 'admin' ? <>
            <button className="nav-admin active-admin" onClick={openCreateMatch}><Plus size={15} /><span className="nav-admin-label">Yeni maç</span></button>
            <button className="icon-button signout-button" aria-label="Yönetici oturumunu kapat" onClick={signOut}><LogOut size={16} /></button>
          </> : userRole === 'reporter' ? <>
            <button className="nav-admin active-admin" onClick={openCreateNews}><PenLine size={14} /><span className="nav-admin-label">Haber yaz</span></button>
            <button className="icon-button signout-button" aria-label="Haberci oturumunu kapat" onClick={signOut}><LogOut size={16} /></button>
          </> : user ? <button className="icon-button signout-button" aria-label="Yetkisiz oturumdan çık" title="Bu hesapta site rolü yok · Çıkış" onClick={signOut}><LogOut size={16} /></button> : <button className="nav-admin" onClick={() => setModal('auth')}><CircleUserRound size={16} /><span className="nav-admin-label">Giriş</span></button>}
          <button className="mobile-menu" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={18} /> : <Menu size={19} />}</button>
        </div>
      </header>

      <main>
        {page === 'siradaki' && <UpcomingFinalsPage matches2027={dbMatches.filter((m) => m.season_year === 2027)} onOpenMatch={(m) => { setDetailMatch(m); setModal('match-detail') }} />}
        {page === 'finaller' && <section className="section-wrap finals-page">
          <h2>TÜM FİNALLER</h2>
          <div className="finals-filter">{[0, ...finalYears].map((year) => <button key={year} className={yearFilter === year ? 'button-primary' : 'button-outline'} onClick={() => setYearFilter(year)}>{year || 'Tümü'}</button>)}</div>
          {shownFinals.length ? <div className="archive-list">{shownFinals.map((match) => <div key={match.id}><ArchiveRow match={match} onOpen={() => { setDetailMatch(match); setModal('match-detail') }} /></div>)}</div> : <p>{yearFilter} için henüz final eklenmedi.</p>}
        </section>}
        <div hidden={page !== 'home'}>
        <section className="hero section-wrap" id="arena">
          <motion.div className="hero-content" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
            <div className="eyebrow"><span className="eyebrow-line" /> EFSANEVİ REKABET <span className="eyebrow-separator">/</span> 2027 SEZONU</div>
            <div className="hero-duel">
              <div className="hero-side team-y">
                <span className="hero-kicker">DİZİLİŞ · <i>3-4-3</i></span>
                <motion.h1 aria-label="cekirgeyagiz" initial={{ opacity: 0, x: -26, filter: 'blur(9px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} transition={{ duration: .82, delay: .12, ease: [.16, 1, .3, 1] }}><span aria-hidden="true">cekirge<br />yagiz</span></motion.h1>
                <div className="hero-team-meta"><span className="team-mark y-mark"><Zap size={14} fill="currentColor" /></span><span>HIZLI KONTRATAK</span></div>
              </div>
              <motion.div className="versus-shield" aria-label="Karşılaşma" initial={{ opacity: 0, scale: .72, rotate: 0 }} animate={{ opacity: 1, scale: 1, rotate: 45 }} transition={{ duration: .9, delay: .2, ease: [.16, 1, .3, 1] }}>
                <div className="shield-inner"><Swords size={18} /><span>VS</span><small>FINAL</small></div>
              </motion.div>
              <div className="hero-side team-m">
                <span className="hero-kicker">DİZİLİŞ · <i>4-1-2-3</i></span>
                <motion.h1 aria-label="muratspsp" initial={{ opacity: 0, x: 26, filter: 'blur(9px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} transition={{ duration: .82, delay: .2, ease: [.16, 1, .3, 1] }}><span aria-hidden="true">murat<br />spsp</span></motion.h1>
                <div className="hero-team-meta"><span className="team-mark m-mark"><Crosshair size={14} /></span><span>HIZLI KONTRATAK</span></div>
              </div>
            </div>
            <div className="hero-sub"><span /> 2025 — 2027 <span className="hero-sub-dot">·</span> 2025 – 2027 FİNAL KAYITLARI <span /></div>

            <div className="quotes-grid">
              <motion.article className="quote-card quote-y" whileHover={{ y: -3 }}>
                <span className="quote-symbol">“</span><div className="quote-author"><span className="quote-orbit" /> cekirgeyagiz</div>
                <p>Ben finaldeysem,<br /><b>Kazanırım.</b></p><span className="quote-index">cekirgeyagiz</span>
              </motion.article>
              <motion.article className="quote-card quote-m" whileHover={{ y: -3 }}>
                <span className="quote-symbol">“</span><div className="quote-author"><span className="quote-orbit" /> muratspsp</div>
                <p>Hiçbir oyuncu hepinizden<br /><b>güçlü değildir.</b></p><span className="quote-index">muratspsp</span>
              </motion.article>
            </div>

            <motion.article className="spotlight-card" role="button" tabIndex={0} aria-label={`${spotlight.title} maç detaylarını aç`} onClick={() => { setDetailMatch(spotlight); setModal('match-detail') }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDetailMatch(spotlight); setModal('match-detail') } }} whileHover={{ y: -2 }}>
              <div className="spotlight-head"><div className="spotlight-label"><span className="pulse-dot" /> SON FİNAL</div><span className="final-badge"><Flag size={12} /> {spotlight.season_year}</span></div>
              <div className="spotlight-body">
              <div className="spotlight-date"><CalendarDays size={15} /><span>{formatDate(spotlight.match_date).toLocaleUpperCase('tr-TR')}</span><strong>{spotlight.title.toLocaleUpperCase('tr-TR')}</strong></div>
                <div className="spotlight-match">
                  <span className="spotlight-team y-text">cekirgeyagiz</span><span className={`spotlight-versus ${spotlightComplete ? 'spotlight-score-result' : ''}`}>{spotlightComplete ? `${spotlight.score_y} — ${spotlight.score_m}` : 'VS'}</span><span className="spotlight-team m-text">muratspsp</span>
                </div>
                <div className="countdown-block">
                  {spotlightComplete ? <span className="countdown-status"><Trophy size={14} /> FİNAL TAMAMLANDI</span> : countdown.status ? <span className="countdown-status"><Clock3 size={14} /> {countdown.status}</span> : <div className="countdown-units">
                    {[[countdown.days, 'GÜN'], [countdown.hours, 'SAAT'], [countdown.minutes, 'DAKİKA'], [countdown.seconds, 'SANİYE']].map(([value, label]) => <div className="countdown-unit" key={label}><AnimatePresence mode="wait" initial={false}><motion.b key={value} initial={{ y: 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -5, opacity: 0 }} transition={{ duration: .16 }}>{value}</motion.b></AnimatePresence><small>{label}</small></div>)}
                  </div>}
                </div>
              </div>
              <div className="spotlight-footer"><span><Shield size={14} /> {spotlightComplete ? `${spotlight.season_year} sezonu · Detay için tıkla` : 'Skor bekleniyor'}</span><span className="record-state"><span /> {spotlightComplete ? spotlightWinner : 'MAÇ SKORU BEKLENİYOR'}</span></div>
            </motion.article>
          </motion.div>
          <div className="hero-index"><span>01</span><i /> 04 — ARENA</div>
          <div className="scroll-hint"><span /> KAYDIRARAK KEŞFET</div>
        </section>

        <section className="arena-pillars section-wrap" aria-label="Arşiv özeti">
          <div className="pillars-grid">
            <button type="button" className="pillar-card pillar-y" onClick={() => setModal('season-2025')}>
              <span className="pillar-kicker">2025 ARŞİVİ</span>
              <strong>7 Final Kaydı</strong>
              <span className="pillar-sub">Tıkla, 2025 maçlarını incele →</span>
            </button>
            <button type="button" className="pillar-card pillar-gold" onClick={() => setModal('season-2026')}>
              <span className="pillar-kicker">2026 SEZONU</span>
              <strong>muratspsp</strong>
              <span className="pillar-sub">Şampiyon özeti • 13 maçlık arşiv</span>
            </button>
            <a className="pillar-card pillar-m" href="#istatistikler">
              <span className="pillar-kicker">YENİ DÖNEM</span>
              <strong>Eksiksiz Kayıt</strong>
              <span className="pillar-sub">Gol, asist ve dakika analizi →</span>
            </a>
          </div>
        </section>

        <section className="section-wrap nx" id="haberler">
          <div className="nx-head">
            <h2>Haberler</h2>
            {userRole && <button className="button-primary" onClick={openCreateNews}><PenLine size={15} /> Haber yaz</button>}
          </div>
          {newsItems.length > 0 && <div className="nx-filter">{['', ...new Set(newsItems.map((item) => item.category))].map((category) => <button key={category} className={newsCategory === category ? 'active' : ''} onClick={() => setNewsCategory(category)}>{category || 'Hepsi'}</button>)}</div>}
          {newsItems.length ? <div className="nx-grid">
            {newsItems.filter((item) => !newsCategory || item.category === newsCategory).map((item, index) => {
              const canEdit = userRole === 'admin' || (userRole === 'reporter' && item.author_id === user?.id)
              return <article key={item.id} className={index === 0 ? 'nx-card nx-lead' : 'nx-card'}>
                {item.image_url && <img className="nx-photo" src={item.image_url} alt="" loading="lazy" />}
                <div className="nx-meta"><b>{item.category}</b><span>{item.status === 'draft' ? 'Taslak' : formatDate(item.published_at ?? item.updated_at)}</span></div>
                <h3>{item.title}</h3>
                <p>{item.excerpt}</p>
                <div className="nx-foot"><span>{item.author_name}</span><div className="nx-foot-actions"><button type="button" onClick={() => openNews(item)}>Devamını oku <ArrowRight size={14} /></button>{canEdit && <button type="button" className="nx-edit-btn" onClick={() => openEditNews(item)}><Pencil size={13} /> Düzenle</button>}</div></div>
              </article>
            })}
          </div> : <p className="nx-empty">Henüz haber yok. İlk haber yayınlandığında burada görünecek.</p>}
        </section>

        <section className="section-wrap seasons-section" id="sezonlar">
          <SectionHeading number="01" title="ŞAMPİYONLUKLAR" subtitle="2025 & 2026 SEZONLARI" />
          <div className="champion-grid">
            <motion.button className="champion-card champion-2025" onClick={() => setModal('season-2025')} whileHover={{ y: -5 }}>
              <span className="season-watermark" aria-hidden="true">25</span>
              <div className="champion-card-top"><span className="season-stamp">SEZON <b>2025</b></span><span className="open-label">Maçları gör <ArrowRight size={14} /></span></div>
              <div className="champion-trophy"><Trophy size={24} /></div>
              <span className="champion-label">2025 SEZONU ŞAMPİYONU</span>
              <strong className="champion-name">muratspsp</strong>
              <span className="champion-reason">Gol Farkı Üstünlüğü ile</span>
              <div className="champion-stats"><div><small>CEKİRGEYAGIZ</small><b className="y-text">3G</b></div><span className="stat-separator" /><div><small>SEZON GOLÜ</small><b>16 <i>—</i> 24</b></div><span className="stat-separator" /><div><small>MURATSPSP</small><b className="m-text">3G</b></div></div>
              <div className="champion-card-bottom"><span><Check size={13} /> 7 maç · Gol farkı ile</span><span className="round-arrow"><ArrowRight size={15} /></span></div>
            </motion.button>
            <motion.button className="champion-card champion-2026" onClick={() => setModal('season-2026')} whileHover={{ y: -5 }}>
              <span className="season-watermark" aria-hidden="true">26</span>
              <div className="champion-card-top"><span className="season-stamp">SEZON <b>2026</b></span><span className="open-label">Maçları gör <ArrowRight size={14} /></span></div>
              <div className="champion-trophy"><Trophy size={24} /></div>
              <span className="champion-label">2026 SEZONU ŞAMPİYONU</span>
              <strong className="champion-name">muratspsp</strong>
              <span className="champion-reason">Sezon Şampiyonu</span>
              <p className="champion-note">2026 sezonunun 13 finali ve kayıtlı gol detayları.</p>
              <div className="champion-card-bottom"><span><Database size={13} /> 13 maç</span><span className="round-arrow"><ArrowRight size={15} /></span></div>
            </motion.button>
          </div>
          <div className="season-note"><span className="note-dash" /> ŞAMPİYONLAR KALICI OLARAK SABİTLENMİŞTİR <span className="note-dash" /></div>
        </section>

        <section className="section-wrap squads-section" id="kadrolar">
          <SectionHeading number="02" title="KADROLAR" subtitle="GÜNCEL DİZİLİŞLER" />
          <div className="squad-grid">
            {squads.map((squad, index) => <motion.article className={`squad-card squad-${squad.team_key}`} key={squad.team_key} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .18 }} transition={{ delay: index * .12 }}>
              <div className="squad-card-head"><div><span className={`squad-team-label ${squad.team_key === 'y' ? 'y-text' : 'm-text'}`}><span className="squad-mini-dot" /> {squad.display_name}</span><span className="squad-plan">Güncel kadro</span></div>{userRole === 'admin' && <button className="edit-inline" onClick={() => editSquad(squad)}><Pencil size={13} /> Düzenle</button>}</div>
              <button className="squad-image-button" onClick={() => { setSelectedSquad(squad); setModal('lightbox') }} aria-label={`${squad.display_name} kadrosunu büyüt`}>
                <img src={squadImage(squad)} alt={`${squad.display_name} ${squad.formation} dizilişi`} />
                <span className="zoom-hint"><ImageIcon size={14} /> Büyüt</span>
              </button>
              <div className="squad-card-foot"><div className="formation-label"><small>DİZİLİŞ</small><b>{squad.formation}</b></div><span className="squad-foot-rule" /><div className="playstyle-label"><small>OYUN PLANI</small><b><Zap size={13} /> {squad.playstyle}</b></div><span className={`team-monogram ${squad.team_key}`}>{squad.team_key === 'y' ? 'Y' : 'M'}</span></div>
            </motion.article>)}
          </div>
          <div className="squad-caption"><span><span className="caption-line cyan" /> CEKİRGEYAGIZ / 3-4-3</span><span><span className="caption-line red" /> MURATSPSP / 4-1-2-3</span></div>
        </section>

        <section className="section-wrap stats-section" id="istatistikler">
          <SectionHeading number="03" title="İSTATİSTİK MERKEZİ" subtitle="GOLLER, ASİSTLER VE DAKİKALAR" />
          <div className="stats-toolbar">
            <div className="stats-tabs" role="tablist" aria-label="İstatistik kaynağı">
              <button className={statsTab === 'new' ? 'selected' : ''} onClick={() => setStatsTab('new')} role="tab" aria-selected={statsTab === 'new'}><span className="live-tab-dot" /> 2027 Kayıtları <small>2027</small></button>
              <button className={statsTab === 'legacy' ? 'selected' : ''} onClick={() => setStatsTab('legacy')} role="tab" aria-selected={statsTab === 'legacy'}><Database size={14} /> 2026 Özeti <small>KISMİ</small></button>
            </div>
            <div className={`stats-source ${connection}`}><span className="source-icon">{connection === 'connected' ? <Database size={13} /> : <Cloud size={13} />}</span>{connection === 'connected' ? 'Canlı' : 'Çevrimdışı'}</div>
          </div>
          <div className="stats-filter-bar">
            <div className="stats-team-pills" role="group" aria-label="Takım filtresi">
              <button type="button" className={statsTeam === 'all' ? 'active' : ''} onClick={() => setStatsTeam('all')}>Tümü</button>
              <button type="button" className={`pill-y ${statsTeam === 'y' ? 'active' : ''}`} onClick={() => setStatsTeam('y')}>cekirgeyagiz</button>
              <button type="button" className={`pill-m ${statsTeam === 'm' ? 'active' : ''}`} onClick={() => setStatsTeam('m')}>muratspsp</button>
            </div>
            <input
              type="search"
              className="stats-search-input"
              placeholder="Oyuncu ara…"
              value={statsQuery}
              onChange={(e) => setStatsQuery(e.target.value)}
              aria-label="Oyuncu ara"
            />
          </div>
          {statsTab === 'new' ? <NewEraStats metrics={metrics} hasEvents={filteredNewEvents.length > 0} query={statsQuery} possession={newSeasonPossession} teamStats={newSeasonTeamStats} /> : <LegacyStats metrics={legacyMetrics} query={statsQuery} />}
        </section>

        </div>
        {page === 'yonetim' && <section className="section-wrap admin-section" id="yonetim">
          <SectionHeading number="04" title="YÖNETİM" subtitle={`YÖNETİCİ OTURUMU · ${displayNick(user?.email)}`} />
          <div className="reporter-access-card">
            <div className="reporter-access-copy"><span className="reporter-access-icon"><UserRoundPlus size={17} /></span><div><b>HABERCİ HESABI</b><p>Bu ekrandan e-posta ve ilk şifreyle yeni hesap açabilirsin. Haberci maç/kadro yönetemez; yalnızca haber yazar ve yayınlar. Mevcut hesabı da rol olarak ekleyebilirsin.</p></div></div>
            <div className="reporter-access-form"><label className="sr-only" htmlFor="reporter-email">Haberci e-posta adresi</label><input id="reporter-email" type="email" value={reporterEmail} onChange={(event) => setReporterEmail(event.target.value)} placeholder="haberci@ornek.com" autoComplete="off" /><label className="sr-only" htmlFor="reporter-password">Haberci ilk şifresi</label><input id="reporter-password" type="password" value={reporterPassword} onChange={(event) => setReporterPassword(event.target.value)} placeholder="İlk şifre · en az 10 karakter" autoComplete="new-password" minLength={10} /><button type="button" className="button-primary" onClick={() => void createReporterAccount()} disabled={busy}><UserRoundPlus size={14} /> HESAP AÇ + HABERCİ YAP</button><button type="button" className="button-outline" onClick={() => void updateReporterRole('assign_reporter_by_email')} disabled={busy}>MEVCUT HESABI HABERCİ YAP</button><button type="button" className="button-outline" onClick={() => void updateReporterRole('remove_reporter_by_email')} disabled={busy}>YETKİYİ KALDIR</button></div>
          </div>
          <div className="admin-toolbar"><div className="admin-toolbar-copy"><span className="admin-online"><span /> YETKİLİ ERİŞİM</span><p>Maçları, olay çizelgelerini ve kadro kayıtlarını yönetin.</p></div><div className="admin-actions"><button className="button-outline" onClick={exportJson} disabled={!configured}><ArrowDownToLine size={15} /> JSON dışa aktar</button><label className={`button-outline import-button ${!configured ? 'disabled' : ''}`}><Upload size={15} /> JSON içe aktar<input type="file" accept="application/json,.json" disabled={!configured} onChange={(e) => void importJson(e.target.files?.[0])} /></label><button className="button-primary" onClick={openCreateMatch}><Plus size={16} /> Yeni maç</button></div></div>
          {dbMatches.length === 0 ? <div className="admin-empty"><Database size={22} /><span>Bağlı arşivde düzenlenecek maç yok.</span></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>SEZON</th><th>FİNAL</th><th>TARİH</th><th>SKOR</th><th>ETİKET</th><th>İŞLEM</th></tr></thead><tbody>{dbMatches.slice().sort((a, b) => b.match_date.localeCompare(a.match_date)).map((match) => <tr key={match.id}><td className="mono">{match.season_year}</td><td><b>{match.title}</b><small>#{match.match_number}</small></td><td>{formatDate(match.match_date)}</td><td className="mono">{match.score_y ?? '—'} : {match.score_m ?? '—'}</td><td><span className={match.is_legacy ? 'legacy-tag' : 'new-tag'}>{match.is_legacy ? 'ESKİ ARŞİV' : match.is_spotlight ? 'VİTRİN' : 'YENİ DÖNEM'}</span></td><td><div className="table-actions"><button aria-label={`${match.title} detay`} title="Maç akışı" onClick={() => { setDetailMatch(match); setModal('match-detail') }}><Eye size={14} /></button><button aria-label={`${match.title} düzenle`} title="Düzenle" onClick={() => openEditMatch(match)}><Pencil size={14} /></button><button className="danger-icon" aria-label={`${match.title} sil`} onClick={() => setDeleteTarget(match)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>}
        </section>}
      </main>

      <footer className="site-footer"><a className="footer-brand" href="#arena"><span className="brand-mark" aria-hidden="true"><Trophy size={16} /></span><span>TARİHİ FİNALLER</span></a><div className="footer-center"><span>CEKİRGEYAGIZ</span><Swords size={13} /><span>MURATSPSP</span></div><div className="footer-meta"><span>2025 — 2027</span></div></footer>

      <AnimatePresence>
        {modal === 'news-edit' && userRole && <Modal onClose={() => setModal(null)} size="wide">
          <div className="match-modal-header"><div><div className="modal-eyebrow"><PenLine size={14} /> {userRole === 'admin' ? 'YÖNETİCİ' : 'HABERCİ'}</div><h2 className="modal-title">{editingNews ? 'HABER DÜZENLE' : 'YENİ HABER'}</h2></div><button className="close-button" onClick={() => setModal(null)} aria-label="Kapat"><X size={19} /></button></div>
          <form className="news-editor-form" onSubmit={(event) => { event.preventDefault(); void saveNews('published') }}>
            <div className="news-editor-grid"><label>KATEGORİ<input value={newsDraft.category} maxLength={32} onChange={(event) => setNewsDraft({ ...newsDraft, category: event.target.value })} placeholder="Maç Günü" required /></label><label>BAŞLIK<input value={newsDraft.title} maxLength={140} onChange={(event) => setNewsDraft({ ...newsDraft, title: event.target.value })} placeholder="Başlık" required /></label><label className="news-full-field">FOTOĞRAF (isteğe bağlı)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { void uploadNewsPhoto(event.target.files?.[0]); event.target.value = '' }} /></label>
              {newsDraft.image_url && <div className="news-full-field"><img className="nx-photo" src={newsDraft.image_url} alt="Seçilen haber fotoğrafı" /><button type="button" className="button-outline" onClick={() => setNewsDraft({ ...newsDraft, image_url: null })}>Fotoğrafı kaldır</button></div>}
              <label className="news-full-field">KISA ÖZET<textarea value={newsDraft.excerpt} maxLength={260} rows={2} onChange={(event) => setNewsDraft({ ...newsDraft, excerpt: event.target.value })} placeholder="Haber kartında görünecek kısa giriş" required /></label><label className="news-full-field">HABER METNİ<textarea value={newsDraft.body} maxLength={20000} rows={10} onChange={(event) => setNewsDraft({ ...newsDraft, body: event.target.value })} placeholder="Metin…" required /></label></div>
            <div className="news-editor-footer"><span><LockKeyhole size={13} /> {editingNews?.status === 'published' ? 'Yayınlanan değişiklikler anında görünür.' : 'Taslaklar yalnızca yazara ve yöneticiye görünür.'}</span><div>{editingNews && <button type="button" className="button-danger" disabled={busy} onClick={() => { if (window.confirm('Bu haberi kalıcı olarak silmek istiyor musun?')) void deleteNews(editingNews) }}><Trash2 size={14} /> SİL</button>}<button type="button" className="button-outline" disabled={busy} onClick={() => void saveNews('draft')}>TASLAK KAYDET</button><button type="submit" className="button-primary" disabled={busy}>{busy ? 'KAYDEDİLİYOR…' : editingNews?.status === 'published' ? 'YAYINI GÜNCELLE' : 'YAYINLA'} <Send size={14} /></button></div></div>
          </form>
        </Modal>}
        {modal === 'news-detail' && selectedNews && <Modal onClose={() => setModal(null)} size="wide"><div className="news-detail-top"><div className="modal-eyebrow gold"><Newspaper size={14} /> {selectedNews.category} · HABER</div><h2 className="news-detail-title">{selectedNews.title}</h2><div className="news-detail-byline">YAZAN <b>{selectedNews.author_name}</b><span /> {formatDate(selectedNews.published_at ?? selectedNews.created_at)}</div></div>{selectedNews.image_url && <img className="nx-photo nx-photo-full" src={selectedNews.image_url} alt={selectedNews.title} />}<p className="news-detail-excerpt">{selectedNews.excerpt}</p><div className="news-detail-body">{selectedNews.body}</div>{(userRole === 'admin' || (userRole === 'reporter' && selectedNews.author_id === user?.id)) && <div className="news-detail-actions"><button className="button-outline" onClick={() => openEditNews(selectedNews)}><Pencil size={14} /> HABERİ DÜZENLE</button></div>}</Modal>}
        {modal === 'auth' && <Modal onClose={() => setModal(null)} size="small"><div className="modal-eyebrow"><LockKeyhole size={14} /> YETKİLİ GİRİŞİ</div><h2 className="modal-title">GİRİŞ</h2>{supabase ? <form className="auth-form" onSubmit={signIn}><p className="modal-description">Yönetici veya haberci hesabınızla giriş yapın. Hesabınıza tanımlı rol, görebileceğiniz işlemleri belirler.</p><label>E-POSTA<input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} autoComplete="username" required /></label><label>ŞİFRE<input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} autoComplete="current-password" required /></label><button className="button-primary full-button" disabled={busy}>{busy ? 'GİRİŞ YAPILIYOR…' : 'GİRİŞ YAP'} <ArrowRight size={15} /></button></form> : <div className="offline-auth"><Cloud size={23} /><p>Arşiv herkese açık ve salt okunur durumda. Yazma işlemlerini açmak için <b>.env.local</b> dosyasına Supabase URL ve anon key değerlerini ekleyin.</p><span>BU EKRAN YALNIZCA YETKİLİ HESAPLARA AÇIKTIR</span></div>}</Modal>}
        {modal === 'season-2025' && <Modal onClose={() => setModal(null)}><div className="modal-eyebrow gold"><Trophy size={14} /> 2025 SEZONU</div><h2 className="modal-title">2025 MAÇLARI</h2><div className="modal-champion-strip"><span>ŞAMPİYON</span><b>muratspsp</b><small>GOL FARKI ÜSTÜNLÜĞÜ İLE</small><strong>16 <i>—</i> 24</strong></div><div className="archive-filter-row" role="group" aria-label="2025 maç filtresi">{([['all', 'Tümü'], ['y', 'cekirgeyagiz'], ['m', 'muratspsp'], ['note', 'Özel Not']] as const).map(([key, label]) => <button key={key} type="button" className={archiveFilter === key ? 'active' : ''} onClick={() => setArchiveFilter(key)}>{label}</button>)}</div><div className="archive-list-head"><span>SEZON ARŞİVİ</span><span>{filteredArchive.length} / {archiveMatches.length} KARŞILAŞMA</span></div><div className="archive-list">{filteredArchive.length ? filteredArchive.map((match) => <ArchiveRow key={match.id} match={match} />) : <div className="metric-empty"><span>Bu filtreye uygun 2025 maçı yok.</span></div>}</div><div className="modal-footnote"><Shield size={14} /> 2025 sezonunun final sonuçları.</div></Modal>}
        {modal === 'season-2026' && <Modal onClose={() => setModal(null)} size="wide"><div className="modal-eyebrow gold"><Trophy size={14} /> 2026 SEZONU</div><h2 className="modal-title">2026 MAÇLARI</h2><div className="year-summary-hero"><span className="summary-season">SEZON ŞAMPİYONU</span><div className="summary-champ">muratspsp <Trophy size={22} /></div><span className="summary-divider" /><p>Bazı maçların skoru ve gol detayları henüz kayıtlı değil.</p></div><div className="archive-list-head"><span>2026 MAÇLARI</span><span>{season2026Matches.filter((match) => match.score_y !== null && match.score_m !== null).length} / {season2026Matches.length} TAMAMLANDI</span></div><div className="archive-list">{season2026Matches.map((match) => <ArchiveRow key={match.id} match={match} onOpen={() => { setDetailMatch(match); setModal('match-detail') }} />)}</div><div className="modal-footnote"><Database size={14} /> Detayı olan maçlara tıklayıp gol akışını açabilirsin.</div></Modal>}
        {modal === 'match-detail' && detailMatch && <Modal onClose={() => setModal(null)} size="normal"><div className="modal-eyebrow gold"><Clock3 size={14} /> MAÇ MERKEZİ · {detailMatch.season_year}</div><h2 className="modal-title">{detailMatch.title}</h2><div className="modal-champion-strip"><span>{formatDate(detailMatch.match_date)}</span><b><span className="y-text">{detailMatch.score_y ?? '—'}</span> <i>:</i> <span className="m-text">{detailMatch.score_m ?? '—'}</span></b><small>{detailMatch.winner === 'y' ? 'cekirgeyagiz galibiyeti' : detailMatch.winner === 'm' ? 'muratspsp galibiyeti' : detailMatch.winner === 'draw' ? 'Beraberlik' : 'Skor bekleniyor'}</small>{detailMatch.note && <strong>{detailMatch.note}</strong>}</div><div className="md-tabs" role="tablist" aria-label="Maç detay sekmeleri"><button type="button" role="tab" aria-selected={detailTab === 'events'} className={detailTab === 'events' ? 'active' : ''} onClick={() => setDetailTab('events')}>Olaylar</button><button type="button" role="tab" aria-selected={detailTab === 'stats'} className={detailTab === 'stats' ? 'active' : ''} onClick={() => setDetailTab('stats')}>İstatistikler</button><button type="button" role="tab" aria-selected={detailTab === 'standings'} className={detailTab === 'standings' ? 'active' : ''} onClick={() => setDetailTab('standings')}>Puan Durumu</button></div><MatchDetailTabs match={detailMatch} tab={detailTab} events={detailEvents} seasonMatches={allFinals.filter((m) => m.season_year === detailMatch.season_year)} /></Modal>}
        {modal === 'lightbox' && <Modal onClose={() => setModal(null)} size="lightbox"><div className="lightbox-header"><div><span className={`squad-team-label ${selectedSquad.team_key === 'y' ? 'y-text' : 'm-text'}`}>{selectedSquad.display_name}</span><b>{selectedSquad.formation} <i>·</i> {selectedSquad.playstyle}</b></div><button className="close-button" onClick={() => setModal(null)} aria-label="Kapat"><X size={19} /></button></div><img className="lightbox-image" src={squadImage(selectedSquad)} alt={`${selectedSquad.display_name} kadro büyük görünüm`} /></Modal>}
        {modal === 'squad' && <Modal onClose={() => setModal(null)} size="small"><div className="modal-eyebrow"><Flag size={14} /> KADRO AYARLARI</div><h2 className="modal-title">KADRO DÜZENLE</h2><form className="auth-form" onSubmit={saveSquad}><label>TAKIM<input value={squadDraft.display_name} onChange={(e) => setSquadDraft({ ...squadDraft, display_name: e.target.value })} required /></label><div className="form-two"><label>DİZİLİŞ<input value={squadDraft.formation} onChange={(e) => setSquadDraft({ ...squadDraft, formation: e.target.value })} required /></label><label>OYUN PLANI<input value={squadDraft.playstyle} onChange={(e) => setSquadDraft({ ...squadDraft, playstyle: e.target.value })} required /></label></div><label>GÖRSEL URL<input value={squadDraft.image_url} onChange={(e) => setSquadDraft({ ...squadDraft, image_url: e.target.value })} /></label><label className="upload-control"><span><Upload size={15} /> Supabase Storage’dan görsel yükle</span><input type="file" accept="image/*" onChange={(e) => void uploadSquadImage(e.target.files?.[0])} /></label><button className="button-primary full-button" disabled={busy}>KADROYU KAYDET <Check size={15} /></button></form></Modal>}
        {modal === 'match' && <Modal onClose={() => setModal(null)} size="wide"><div className="match-modal-header"><div><div className="modal-eyebrow"><Goal size={14} /> MAÇ GİRİŞİ</div><h2 className="modal-title">{matchForm.id ? 'MAÇ DÜZENLE' : 'YENİ MAÇ'}</h2></div><button className="close-button" onClick={() => setModal(null)} aria-label="Kapat"><X size={19} /></button></div><form onSubmit={(e) => void saveMatch(e)} className="match-editor-form">
          <div className="bulk-import-box">
            <div className="bulk-import-head"><span>AI İLE MAÇ DOLDUR (GROQ 120B)</span><small>Skor, dakika, golcü, asist ve açıklama otomatik ayrıştırılır</small></div>
            <textarea rows={4} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder={"cekirgeyagiz - muratspsp (7–2)\n1. 30' (05:16) · cekirgeyagiz — #9 Gabriel Batistuta | Asist: #24 Alex\n   Gol açıklaması..."} />
            <div className="bulk-import-actions">
              <button type="button" className="button-primary" disabled={busy} onClick={() => void fillFromMatchText()}><Zap size={14} /> {busy ? "AI OKUYOR…" : "AI İLE DOLDUR"}</button>
              {bulkText && <button type="button" className="button-outline" onClick={() => setBulkText('')}>Temizle</button>}
            </div>
          </div>
          <div className="editor-section-label"><span>01</span> MAÇ BİLGİSİ <i /></div>
          <div className="editor-grid"><label>FİNAL SEÇ<select value={upcoming2027Finals.some((f) => f.title === matchForm.title) ? matchForm.title : '__custom__'} onChange={(e) => { const val = e.target.value; if (val === '__custom__') { setMatchForm({ ...matchForm, id: undefined, title: '' }); setEventDrafts([]); return } const picked = upcoming2027Finals.find((f) => f.title === val); if (!picked) return; const existing = dbMatches.find((m) => m.season_year === 2027 && (m.title.toLocaleLowerCase('tr-TR').trim() === picked.title.toLocaleLowerCase('tr-TR').trim() || m.match_date.slice(0, 10) === picked.match_date)); if (existing) { openEditMatch(existing); notify('Bu final zaten kayıtlı, düzenleme açıldı.'); return } setMatchForm({ ...matchForm, id: undefined, season_year: '2027', match_number: String(picked.match_number), title: picked.title, match_date: picked.match_date }); setEventDrafts([]) }}>{upcoming2027Finals.map((f) => { const exists = dbMatches.some((m) => m.season_year === 2027 && (m.title.toLocaleLowerCase('tr-TR').trim() === f.title.toLocaleLowerCase('tr-TR').trim() || m.match_date.slice(0, 10) === f.match_date)); return <option key={f.id} value={f.title}>{String(f.match_number).padStart(2, '0')} · {f.title}{exists ? ' (kayıtlı)' : ''}</option> })}<option value="__custom__">Özel / başka final…</option></select></label>{!upcoming2027Finals.some((f) => f.title === matchForm.title) && <label>ÖZEL FİNAL ADI<input value={matchForm.title} onChange={(e) => setMatchForm({ ...matchForm, title: e.target.value })} placeholder="Final adı" required /></label>}<label>TARİH<input type="date" value={matchForm.match_date} onChange={(e) => setMatchForm({ ...matchForm, match_date: e.target.value })} required /></label><label>SEZON<input type="number" min="2025" max="2100" value={matchForm.season_year} onChange={(e) => setMatchForm({ ...matchForm, season_year: e.target.value })} required /></label><label>MAÇ NO<input type="number" min="1" value={matchForm.match_number} onChange={(e) => setMatchForm({ ...matchForm, match_number: e.target.value })} required /></label><label>CEKİRGEYAGIZ<input type="number" min="0" value={matchForm.score_y} onChange={(e) => setMatchForm({ ...matchForm, score_y: e.target.value })} placeholder="—" /></label><label>MURATSPSP<input type="number" min="0" value={matchForm.score_m} onChange={(e) => setMatchForm({ ...matchForm, score_m: e.target.value })} placeholder="—" /></label><label>CEKİRGEYAGIZ PAS<input type="number" min="0" value={matchForm.passes_y} onChange={(e) => setMatchForm({ ...matchForm, passes_y: e.target.value })} placeholder="İsteğe bağlı" /></label><label>MURATSPSP PAS<input type="number" min="0" value={matchForm.passes_m} onChange={(e) => setMatchForm({ ...matchForm, passes_m: e.target.value })} placeholder="İsteğe bağlı" /></label><label>KARAR TÜRÜ<select value={matchForm.decided_by} onChange={(e) => setMatchForm({ ...matchForm, decided_by: e.target.value })}><option value="regular">Normal süre</option><option value="extra_time">Uzatma</option><option value="penalties">Penaltılar</option><option value="cancelled">Maç kapandı / iptal</option></select></label>{matchForm.decided_by === 'penalties' && <label>PENALTI KAZANANI<select value={matchForm.winner_override} onChange={(e) => setMatchForm({ ...matchForm, winner_override: e.target.value as '' | 'y' | 'm' | 'draw' })}><option value="">Skora göre otomatik</option><option value="y">cekirgeyagiz</option><option value="m">muratspsp</option></select></label>}<label>NOT<input value={matchForm.note} onChange={(e) => setMatchForm({ ...matchForm, note: e.target.value })} placeholder="İsteğe bağlı" /></label></div>
          <div className="match-stats-editor">
            <div className="match-stats-editor-head">MAÇ İSTATİSTİKLERİ (İSTEĞE BAĞLI)</div>
            <div className="match-stats-editor-grid">
              <div className="stat-pair-row"><span>Şutlar</span><input type="number" min="0" placeholder="Y" value={matchForm.shots_y} onChange={(e) => setMatchForm({ ...matchForm, shots_y: e.target.value })} /><input type="number" min="0" placeholder="M" value={matchForm.shots_m} onChange={(e) => setMatchForm({ ...matchForm, shots_m: e.target.value })} /></div>
              <div className="stat-pair-row"><span>İsabetli Şutlar</span><input type="number" min="0" placeholder="Y" value={matchForm.shots_on_y} onChange={(e) => setMatchForm({ ...matchForm, shots_on_y: e.target.value })} /><input type="number" min="0" placeholder="M" value={matchForm.shots_on_m} onChange={(e) => setMatchForm({ ...matchForm, shots_on_m: e.target.value })} /></div>
              <div className="stat-pair-row"><span>Kaleci Kurtarışı</span><input type="number" min="0" placeholder="Y" value={matchForm.saves_y} onChange={(e) => setMatchForm({ ...matchForm, saves_y: e.target.value })} /><input type="number" min="0" placeholder="M" value={matchForm.saves_m} onChange={(e) => setMatchForm({ ...matchForm, saves_m: e.target.value })} /></div>
              <div className="stat-pair-row"><span>Korner</span><input type="number" min="0" placeholder="Y" value={matchForm.corners_y} onChange={(e) => setMatchForm({ ...matchForm, corners_y: e.target.value })} /><input type="number" min="0" placeholder="M" value={matchForm.corners_m} onChange={(e) => setMatchForm({ ...matchForm, corners_m: e.target.value })} /></div>
              <div className="stat-pair-row"><span>Ofsayt</span><input type="number" min="0" placeholder="Y" value={matchForm.offsides_y} onChange={(e) => setMatchForm({ ...matchForm, offsides_y: e.target.value })} /><input type="number" min="0" placeholder="M" value={matchForm.offsides_m} onChange={(e) => setMatchForm({ ...matchForm, offsides_m: e.target.value })} /></div>
            </div>
          </div>
          {(() => { const py = matchForm.passes_y === '' ? null : Number(matchForm.passes_y); const pm = matchForm.passes_m === '' ? null : Number(matchForm.passes_m); const preview = calcPossession(py, pm); return preview ? <div className="possession-preview"><span>TOPA SAHİP OLMA ÖNİZLEME</span><b><em className="y-text">%{preview.y} cekirgeyagiz</em> — <em className="m-text">%{preview.m} muratspsp</em></b></div> : null })()}
          <label className="spotlight-check"><input type="checkbox" checked={matchForm.is_spotlight} onChange={(e) => setMatchForm({ ...matchForm, is_spotlight: e.target.checked })} /><span><b>Vitrin maçı</b><small>Arena bölümündeki tek maç kartı olarak göster.</small></span></label>
          <div className="editor-section-label"><span>02</span> İLK 11 KADROLARI (İSTEĞE BAĞLI) <i /></div>
          <div className="lineup-editor-grid">
            <div className="lineup-upload-box">
              <span className="y-text">cekirgeyagiz · İlk 11</span>
              {matchForm.lineup_y_url && <div className="lineup-preview"><img src={matchForm.lineup_y_url} alt="cekirgeyagiz ilk 11" /><button type="button" className="button-outline" onClick={() => setMatchForm({ ...matchForm, lineup_y_url: '' })}>Kaldır</button></div>}
              <label className="upload-control"><span><Upload size={14} /> Görsel yükle (JPG/PNG/WEBP)</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { void uploadMatchLineup('y', e.target.files?.[0]); e.target.value = '' }} /></label>
            </div>
            <div className="lineup-upload-box">
              <span className="m-text">muratspsp · İlk 11</span>
              {matchForm.lineup_m_url && <div className="lineup-preview"><img src={matchForm.lineup_m_url} alt="muratspsp ilk 11" /><button type="button" className="button-outline" onClick={() => setMatchForm({ ...matchForm, lineup_m_url: '' })}>Kaldır</button></div>}
              <label className="upload-control"><span><Upload size={14} /> Görsel yükle (JPG/PNG/WEBP)</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { void uploadMatchLineup('m', e.target.files?.[0]); e.target.value = '' }} /></label>
            </div>
          </div>
          <div className="editor-section-label event-label"><span>03</span> DAKİKA BAZLI OLAYLAR <i /></div>
          <div className="event-builder"><div className="event-form-grid"><label>DAKİKA<input value={eventForm.minute_raw} onChange={(e) => setEventForm({ ...eventForm, minute_raw: e.target.value })} placeholder="90+2'" /></label><label>TAKIM<select value={eventForm.team} onChange={(e) => setEventForm({ ...eventForm, team: e.target.value as Team })}><option value="y">cekirgeyagiz</option><option value="m">muratspsp</option></select></label><label>OLAY<select value={eventForm.event_type} onChange={(e) => setEventForm({ ...eventForm, event_type: e.target.value as EventType })}>{Object.entries(eventLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><label>OYUNCU<input value={eventForm.player_name} onChange={(e) => setEventForm({ ...eventForm, player_name: e.target.value })} placeholder="Oyuncu adı" /></label><label>ASİST<input value={eventForm.assist_name} onChange={(e) => setEventForm({ ...eventForm, assist_name: e.target.value })} placeholder="Varsa" /></label><label>OLAY NOTU<input value={eventForm.note} onChange={(e) => setEventForm({ ...eventForm, note: e.target.value })} placeholder="İsteğe bağlı" /></label></div><div className="event-action-row"><button type="button" className="add-event-button" onClick={addEvent}><Plus size={14} /> OLAYI ÇİZELGEYE EKLE</button>{eventDrafts.length > 0 && <button type="button" className="sync-score-button" onClick={syncScoreFromEvents}><Zap size={13} /> SKORU OLAYLARDAN HESAPLA</button>}</div></div>
          <div className="timeline-head"><span>OLAY ÇİZELGESİ</span><small>{eventDrafts.length} KAYIT · DAKİKAYA GÖRE</small></div><div className="event-timeline">{eventDrafts.length ? [...eventDrafts].sort((a, b) => a.minute_sort - b.minute_sort).map((event) => <div className="timeline-item" key={event.id}><span className="timeline-minute">{event.minute_raw}</span><span className={`timeline-dot ${event.team}`} /><span className="timeline-type">{eventLabels[event.event_type]}</span><b>{event.player_name}</b>{event.assist_name && <span className="timeline-assist">Asist: {event.assist_name}</span>}{event.note && <span className="timeline-note">{event.note}</span>}<button type="button" aria-label="Olayı sil" onClick={() => setEventDrafts((prev) => prev.filter((item) => item.id !== event.id))}><X size={14} /></button></div>) : <div className="timeline-empty"><Clock3 size={17} /> Henüz olay eklenmedi. Kayıtlı maçlar boş olay çizelgesiyle başlayabilir.</div>}</div>
          <div className="match-editor-footer"><span><LockKeyhole size={13} /> Kaydettiğinde sitede anında güncellenir.</span><button type="submit" className="button-primary" disabled={busy}>{busy ? 'KAYDEDİLİYOR…' : matchForm.id ? 'DEĞİŞİKLİKLERİ KAYDET' : 'MAÇI KAYDET'} <ArrowRight size={15} /></button></div>
        </form></Modal>}
      </AnimatePresence>

      <AnimatePresence>{deleteTarget && <Modal onClose={() => setDeleteTarget(null)} size="small"><div className="modal-eyebrow danger-text"><Trash2 size={14} /> SİL</div><h2 className="modal-title">MAÇI SİL</h2><p className="modal-description delete-copy"><b>{deleteTarget.title}</b> ve bu maça bağlı olay çizelgesi arşivden kaldırılır.</p><div className="delete-actions"><button className="button-outline" onClick={() => setDeleteTarget(null)}>VAZGEÇ</button><button className="button-danger" onClick={() => void deleteMatch()} disabled={busy}><Trash2 size={14} /> EVET, SİL</button></div></Modal>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 18, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 12, x: '-50%' }}><span className="toast-mark"><Check size={14} /></span>{toast}</motion.div>}</AnimatePresence>
    </div>
  )
}

function SectionHeading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return <div className="section-heading"><div className="section-number"><span>{number}</span><i /></div><h2>{title}</h2><p>{subtitle}</p></div>
}

function MetricCard({ icon, title, subtitle, players, empty, valueKey = 'goals', query = '' }: { icon: React.ReactNode; title: string; subtitle: string; players: PlayerStat[]; empty: boolean; valueKey?: 'goals' | 'assists' | 'total' | 'mvps'; query?: string }) {
  const q = query.trim().toLocaleLowerCase('tr-TR')
  const top = players
    .filter((player) => !q || player.name.toLocaleLowerCase('tr-TR').includes(q))
    .slice()
    .sort((a, b) => b[valueKey] - a[valueKey] || b.total - a.total)
    .filter((player) => player[valueKey] > 0)
    .slice(0, 5)
  return <article className="metric-card"><div className="metric-card-head"><span className="metric-icon">{icon}</span><div><h3>{title}</h3><p>{subtitle}</p></div><span className="metric-head-index">{top.length.toString().padStart(2, '0')}</span></div>{empty || top.length === 0 ? <div className="metric-empty"><span className="empty-dash">—</span><span>Henüz kayıt yok.</span></div> : <div className="rank-list">{top.map((player, index) => <div className={`rank-row ${index === 0 ? 'top-rank' : ''}`} key={player.name}><span className="rank-pos">{String(index + 1).padStart(2, '0')}</span><span className="rank-player">{player.name}{index === 0 && <Award size={12} />}</span><b>{player[valueKey]}</b></div>)}</div>}</article>
}

function MinuteChart({ counts, empty, avgMinute = 0, lateGoals = 0 }: { counts: number[]; empty: boolean; avgMinute?: number; lateGoals?: number }) {
  const max = Math.max(...counts, 1)
  return <article className="metric-card minute-card"><div className="metric-card-head"><span className="metric-icon"><BarChart3 size={16} /></span><div><h3>Gol Dakika Dağılımı</h3><p>{empty ? 'ALTILI DAKİKA BANDI' : `ORT. ${avgMinute}' · 76'+: ${lateGoals} GOL`}</p></div><span className="metric-head-index">{counts.reduce((a, b) => a + b, 0).toString().padStart(2, '0')}</span></div>{empty ? <div className="minute-empty"><BarChart3 size={24} /><span>Henüz gol kaydı yok.</span></div> : <div className="minute-chart">{minuteLabels.map((label, index) => <div className="chart-col" key={label}><span className="chart-count">{counts[index]}</span><div className="chart-track"><motion.div className="chart-fill" initial={{ height: 0 }} animate={{ height: `${Math.max(counts[index] ? 8 : 2, counts[index] / max * 100)}%` }} transition={{ duration: .55, delay: index * .04 }} /></div><small>{label}</small></div>)}</div>}</article>
}

function NewEraStats({ metrics, hasEvents, query, possession, teamStats }: { metrics: MetricSet; hasEvents: boolean; query: string; possession: { y: number; m: number; matchCount: number } | null; teamStats: Array<{ label: string; y: number; m: number }> }) {
  return <><div className="stats-hero-row"><div className="stats-empty-banner"><div className="empty-emblem"><Trophy size={18} /></div><div><b>{hasEvents ? '2027 SEZONU' : '2027 SEZONU'}</b><p>{hasEvents ? 'Maçlar eklendikçe tablo güncellenir.' : 'İlk maç girildiğinde sıralama burada dolar.'}</p></div><span className="empty-banner-status">{hasEvents ? `${metrics.goalTotal} GOL KAYDI` : 'KAYIT BEKLENİYOR'}</span></div></div><div className="metric-grid"><MetricCard icon={<Goal size={16} />} title="Gol Krallığı" subtitle="GOL SAYISINA GÖRE" players={metrics.players} empty={!hasEvents} valueKey="goals" query={query} /><MetricCard icon={<Crosshair size={16} />} title="Asist Krallığı" subtitle="ASİST SAYISINA GÖRE" players={metrics.players} empty={!hasEvents} valueKey="assists" query={query} /><MetricCard icon={<Swords size={16} />} title="Toplam Katkı" subtitle="GOL + ASİST" players={metrics.players} empty={!hasEvents} valueKey="total" query={query} /><MinuteChart counts={metrics.goalMinutes} empty={!hasEvents} avgMinute={metrics.avgMinute} lateGoals={metrics.lateGoals} /><article className="metric-card discipline-card"><div className="metric-card-head"><span className="metric-icon"><ShieldAlert size={16} /></span><div><h3>Disiplin</h3><p>KARTLAR VE KAÇAN FIRSATLAR</p></div></div>{!hasEvents ? <div className="metric-empty"><span className="empty-dash">—</span><span>Henüz kayıt yok.</span></div> : <div className="discipline-values"><div><span className="discipline-dot yellow" /> <b>{metrics.yellows}</b><small>SARI KART</small></div><div><span className="discipline-dot red" /> <b>{metrics.reds}</b><small>KIRMIZI KART</small></div><div><span className="discipline-dot miss" /> <b>{metrics.missedPenalties}</b><small>KAÇAN PENALTI</small></div></div>}</article><MetricCard icon={<Trophy size={16} />} title="Maçın Adamı" subtitle="MAÇ BAŞI G+A LİDERLİĞİ" players={metrics.mvpLeaders} empty={!hasEvents} valueKey="mvps" query={query} /><article className="metric-card season-stats-card"><div className="metric-card-head"><span className="metric-icon"><BarChart3 size={16} /></span><div><h3>2027 Sezon İstatistikleri</h3><p>{possession ? `${possession.matchCount} MAÇ TOPLAMI & ORTALAMASI` : "MAÇ VERİLERİNDEN OTOMATİK HESAPLANIR"}</p></div><span className="metric-head-index">{possession ? `${possession.matchCount} MAÇ` : (teamStats.length ? "AKTİF" : "—")}</span></div>{!possession && teamStats.length === 0 ? <div className="metric-empty"><span className="empty-dash">—</span><span>Pas veya şut/korner verisi girildiğinde sezon özeti burada oluşur.</span></div> : <div className="season-stats-body">{possession && <div className="season-poss-block"><div className="season-poss-top"><span className="y-text"><b>%{possession.y}</b><small>cekirgeyagiz</small></span><span className="season-poss-label">TOPA SAHİP OLMA</span><span className="m-text"><b>%{possession.m}</b><small>muratspsp</small></span></div><div className="possession-bar"><motion.div className="possession-fill-y" initial={{ width: 0 }} animate={{ width: `${possession.y}%` }} transition={{ duration: .5 }} /><motion.div className="possession-fill-m" initial={{ width: 0 }} animate={{ width: `${possession.m}%` }} transition={{ duration: .5 }} /></div></div>}{teamStats.length > 0 && <div className="season-sofa-grid">{teamStats.map((row) => { const total = row.y + row.m; const pctY = total > 0 ? Math.round((row.y / total) * 100) : 50; const pctM = total > 0 ? 100 - pctY : 50; return <div className="sofa-stat-row" key={row.label}><div className="sofa-stat-vals"><b className="y-text">{row.y}</b><span>{row.label}</span><b className="m-text">{row.m}</b></div><div className="sofa-stat-track"><div className="sofa-bar-left"><i style={{ width: `${pctY}%` }} /></div><div className="sofa-bar-right"><i style={{ width: `${pctM}%` }} /></div></div></div> })}</div>}</div>}</article></div><div className="stats-footnote"><span className="footnote-star">✳</span> Sadece 2027 maçları.</div></>
}

function LegacyStats({ metrics, query }: { metrics: MetricSet; query: string }) {
  return <><div className="legacy-warning"><ShieldAlert size={16} /><div><b>2026 kayıtları kısmi</b><span>Bazı maçların gol ve dakika detayı kayıtlı değil.</span></div><span className="legacy-warning-year">2026 / KISMİ</span></div><div className="legacy-stat-grid"><MetricCard icon={<Goal size={16} />} title="Gol Krallığı" subtitle="EKSİK KAYIT" players={metrics.players} empty={false} valueKey="goals" query={query} /><MetricCard icon={<Crosshair size={16} />} title="Asist Krallığı" subtitle="EKSİK KAYIT" players={metrics.players} empty={false} valueKey="assists" query={query} /><MetricCard icon={<Swords size={16} />} title="Toplam Katkı" subtitle="GOL + ASİST · KISMİ" players={metrics.players} empty={false} valueKey="total" query={query} /><MinuteChart counts={metrics.goalMinutes} empty={false} avgMinute={metrics.avgMinute} lateGoals={metrics.lateGoals} /></div><div className="stats-footnote"><span className="footnote-star">✳</span> Detayı girilmemiş maçlar bu tabloya dahil değil.</div></>
}

function ArchiveRow({ match, onOpen }: { match: MatchRecord; onOpen?: () => void }) {
  const result = match.winner === 'y' ? <span className="archive-winner y-text">cekirgeyagiz</span> : match.winner === 'm' ? <span className="archive-winner m-text">muratspsp</span> : match.winner === 'draw' ? <span className="archive-neutral">BERABERE</span> : match.decided_by === 'cancelled' ? <span className="archive-neutral">MAÇ KAPANDI</span> : <span className="archive-neutral">SKOR BEKLENİYOR</span>
  const score = match.score_y == null || match.score_m == null ? '— : —' : `${match.score_y} : ${match.score_m}`
  return <div className={`archive-row ${onOpen ? 'archive-row-clickable' : ''}`} role={onOpen ? 'button' : undefined} tabIndex={onOpen ? 0 : undefined} onClick={onOpen} onKeyDown={(event) => { if (onOpen && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onOpen() } }}><span className="archive-num">{String(match.match_number).padStart(2, '0')}</span><div className="archive-match-info"><b>{match.title}</b><span>{formatDate(match.match_date)}</span></div><div className="archive-result"><strong>{score}</strong>{result}</div>{match.note && <div className="archive-note">{match.note}</div>}</div>
}

function Modal({ children, onClose, size = 'normal' }: { children: React.ReactNode; onClose: () => void; size?: 'normal' | 'small' | 'wide' | 'lightbox' }) {
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}><motion.div className={`modal-panel modal-${size}`} initial={{ opacity: 0, y: 18, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .985 }} transition={{ duration: .2 }} role="dialog" aria-modal="true">{size !== 'lightbox' && <button className="close-button modal-close" onClick={onClose} aria-label="Kapat"><X size={18} /></button>}{children}</motion.div></motion.div>
}

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return value
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(year, month - 1, day))
}


function UpcomingFinalsPage({ matches2027, onOpenMatch }: { matches2027: MatchRecord[]; onOpenMatch: (match: MatchRecord) => void }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const items = useMemo(() => {
    return upcoming2027Finals.map((final) => {
      const normalizedTitle = final.title.toLocaleLowerCase('tr-TR').trim()
      const matched = matches2027.find(
        (m) => m.match_date.slice(0, 10) === final.match_date || m.title.toLocaleLowerCase('tr-TR').trim() === normalizedTitle
      ) ?? null
      const played = Boolean(matched && matched.score_y !== null && matched.score_m !== null)
      const targetMs = new Date(`${final.match_date}T20:00:00+03:00`).getTime()
      return { final, matched, played, targetMs }
    })
  }, [matches2027])

  const nextItem = useMemo(() => {
    const unplayedFuture = items.find((item) => !item.played && item.targetMs > now)
    if (unplayedFuture) return unplayedFuture
    return items.find((item) => !item.played) ?? null
  }, [items, now])

  const diff = nextItem ? Math.max(0, nextItem.targetMs - now) : 0
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  const playedCount = items.filter((item) => item.played).length

  return (
    <section className="section-wrap upcoming-page" id="siradaki">
      <SectionHeading number="27" title="SIRADAKİ FİNALLER" subtitle="2027 SEZON TAKVİMİ · 11 FİNAL" />

      {nextItem ? (
        <div className="upcoming-hero">
          <div className="upcoming-hero-top">
            <span className="upcoming-pill"><span className="upcoming-dot" /> SIRADAKİ FİNAL</span>
            <span className="upcoming-progress">{playedCount} / {items.length} OYNANDI</span>
          </div>
          <div className="upcoming-hero-main">
            <div>
              <h3>{nextItem.final.title}</h3>
              <p>{nextItem.final.date_label}{nextItem.final.note ? ` · ${nextItem.final.note}` : ''}</p>
              <div className="upcoming-vs">
                <span className="y-text">cekirgeyagiz</span>
                <Swords size={14} />
                <span className="m-text">muratspsp</span>
              </div>
            </div>
            <div className="countdown-grid" aria-label="Sıradaki finale geri sayım">
              <div className="countdown-box"><b>{String(days).padStart(2, '0')}</b><small>GÜN</small></div>
              <div className="countdown-box"><b>{String(hours).padStart(2, '0')}</b><small>SAAT</small></div>
              <div className="countdown-box"><b>{String(mins).padStart(2, '0')}</b><small>DAK</small></div>
              <div className="countdown-box"><b>{String(secs).padStart(2, '0')}</b><small>SN</small></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="upcoming-hero">
          <div className="upcoming-hero-top">
            <span className="upcoming-pill"><Check size={13} /> SEZON TAMAMLANDI</span>
            <span className="upcoming-progress">{playedCount} / {items.length} OYNANDI</span>
          </div>
          <h3>2027 takvimindeki tüm finaller oynandı.</h3>
        </div>
      )}

      <div className="upcoming-list">
        {items.map(({ final, matched, played }) => {
          const isNext = nextItem?.final.id === final.id
          return (
            <div
              key={final.id}
              className={`upcoming-row ${isNext ? 'is-next' : ''} ${played ? 'is-played' : ''}`}
              role={matched ? 'button' : undefined}
              tabIndex={matched ? 0 : undefined}
              onClick={matched ? () => onOpenMatch(matched) : undefined}
              onKeyDown={matched ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenMatch(matched) } } : undefined}
            >
              <span className="upcoming-num">{String(final.match_number).padStart(2, '0')}</span>
              <div className="upcoming-info">
                <b>{final.title}</b>
                <span>{final.date_label}{final.note ? ` · ${final.note}` : ''}</span>
              </div>
              <div className="upcoming-status">
                {played && matched ? (
                  <>
                    <strong className="mono">{matched.score_y} : {matched.score_m}</strong>
                    <span className="upcoming-badge played">OYNANDI</span>
                  </>
                ) : (matched?.lineup_y_url || matched?.lineup_m_url) ? (
                  <span className="upcoming-badge next">KADRO HAZIR</span>
                ) : isNext ? (
                  <span className="upcoming-badge next">SIRADAKİ</span>
                ) : (
                  <span className="upcoming-badge">YAKLAŞIYOR</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="stats-footnote">
        <span className="footnote-star">✳</span> Ramazan Bayramı (9–11 Mart) ve Kurban Bayramı (16–19 Mayıs) tarihleri 2027 Diyanet takvimine göre güncellendi. Yönetimden skor girildikçe finaller otomatik olarak “Oynandı” durumuna geçer.
      </div>
    </section>
  )
}


function MatchDetailTabs({ match, tab, events, seasonMatches }: { match: MatchRecord; tab: 'events' | 'stats' | 'standings'; events: EventRecord[]; seasonMatches: MatchRecord[] }) {
  if (tab === 'events') {
    return (
      <div className="md-tab-panel">
        {(match.lineup_y_url || match.lineup_m_url) && (
          <div className="match-lineups">
            <div className="match-lineups-head">MAÇ ÖNCESİ İLK 11</div>
            <div className="match-lineups-grid">
              {match.lineup_y_url && <a className="match-lineup-card" href={match.lineup_y_url} target="_blank" rel="noreferrer"><span className="y-text">cekirgeyagiz</span><img src={match.lineup_y_url} alt={`${match.title} cekirgeyagiz ilk 11`} /></a>}
              {match.lineup_m_url && <a className="match-lineup-card" href={match.lineup_m_url} target="_blank" rel="noreferrer"><span className="m-text">muratspsp</span><img src={match.lineup_m_url} alt={`${match.title} muratspsp ilk 11`} /></a>}
            </div>
          </div>
        )}
        <div className="event-timeline">
          {events.length ? events.map((event) => (
            <div className="timeline-item" key={event.id}>
              <span className="timeline-minute">{event.minute_raw}</span>
              <span className={`timeline-dot ${event.team}`} />
              <span className="timeline-type">{eventLabels[event.event_type]}</span>
              <b>{event.player_name}</b>
              {event.assist_name && <span className="timeline-assist">Asist: {event.assist_name}</span>}
              {event.note && <span className="timeline-note">{event.note}</span>}
            </div>
          )) : <div className="timeline-empty"><Clock3 size={17} /> Bu maç için dakika bazlı olay kaydı girilmemiş.</div>}
        </div>
      </div>
    )
  }

  if (tab === 'stats') {
    const poss = calcPossession(match.passes_y, match.passes_m)
    const rows: Array<{ label: string; y: number; m: number }> = []
    if (match.shots_y != null && match.shots_m != null) rows.push({ label: 'Şutlar', y: match.shots_y, m: match.shots_m })
    if (match.shots_on_y != null && match.shots_on_m != null) rows.push({ label: 'İsabetli Şutlar', y: match.shots_on_y, m: match.shots_on_m })
    if (match.saves_y != null && match.saves_m != null) rows.push({ label: 'Kaleci Kurtarışı', y: match.saves_y, m: match.saves_m })
    if (match.corners_y != null && match.corners_m != null) rows.push({ label: 'Korner', y: match.corners_y, m: match.corners_m })
    if (match.offsides_y != null && match.offsides_m != null) rows.push({ label: 'Ofsayt', y: match.offsides_y, m: match.offsides_m })

    if (!poss && rows.length === 0) {
      return <div className="timeline-empty"><BarChart3 size={17} /> Bu maç için henüz istatistik girilmemiş.</div>
    }

    return (
      <div className="md-tab-panel md-stats-panel">
        {poss && (
          <div className="possession-card possession-inline">
            <div className="possession-head"><span>TOPA SAHİP OLMA</span></div>
            <div className="possession-values">
              <span className="y-text"><b>%{poss.y}</b><small>cekirgeyagiz</small></span>
              <span className="m-text"><b>%{poss.m}</b><small>muratspsp</small></span>
            </div>
            <div className="possession-bar">
              <div className="possession-fill-y" style={{ width: `${poss.y}%` }} />
              <div className="possession-fill-m" style={{ width: `${poss.m}%` }} />
            </div>
          </div>
        )}
        {rows.length > 0 && (
          <div className="sofa-stats-list">
            {rows.map((row) => {
              const total = row.y + row.m
              const pctY = total > 0 ? Math.round((row.y / total) * 100) : 50
              const pctM = total > 0 ? 100 - pctY : 50
              return (
                <div className="sofa-stat-row" key={row.label}>
                  <div className="sofa-stat-vals">
                    <b className="y-text">{row.y}</b>
                    <span>{row.label}</span>
                    <b className="m-text">{row.m}</b>
                  </div>
                  <div className="sofa-stat-track">
                    <div className="sofa-bar-left"><i style={{ width: `${pctY}%` }} /></div>
                    <div className="sofa-bar-right"><i style={{ width: `${pctM}%` }} /></div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Standings tab (calculated live from completed matches of match.season_year)
  const played = seasonMatches.filter((m) => m.score_y != null && m.score_m != null && m.decided_by !== 'cancelled')
  const rowY = { team: 'cekirgeyagiz', key: 'y', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }
  const rowM = { team: 'muratspsp', key: 'm', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }
  for (const m of played) {
    const sy = m.score_y ?? 0
    const sm = m.score_m ?? 0
    rowY.p += 1; rowM.p += 1
    rowY.gf += sy; rowY.ga += sm
    rowM.gf += sm; rowM.ga += sy
    const winner = m.winner ?? (sy > sm ? 'y' : sm > sy ? 'm' : 'draw')
    if (winner === 'y') { rowY.w += 1; rowY.pts += 3; rowM.l += 1 }
    else if (winner === 'm') { rowM.w += 1; rowM.pts += 3; rowY.l += 1 }
    else { rowY.d += 1; rowM.d += 1; rowY.pts += 1; rowM.pts += 1 }
  }
  const table = [rowY, rowM].sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf)

  return (
    <div className="md-tab-panel">
      <div className="standings-wrap">
        <div className="standings-head">{match.season_year} SEZONU PUAN DURUMU · {played.length} MAÇ</div>
        <table className="standings-table">
          <thead>
            <tr><th>#</th><th>TAKIM</th><th>O</th><th>G</th><th>B</th><th>M</th><th>AV</th><th>P</th></tr>
          </thead>
          <tbody>
            {table.map((r, idx) => (
              <tr key={r.key}>
                <td className="mono">{idx + 1}</td>
                <td className={r.key === 'y' ? 'y-text standings-team' : 'm-text standings-team'}>{r.team}</td>
                <td className="mono">{r.p}</td>
                <td className="mono">{r.w}</td>
                <td className="mono">{r.d}</td>
                <td className="mono">{r.l}</td>
                <td className="mono">{r.gf - r.ga >= 0 ? `+${r.gf - r.ga}` : r.gf - r.ga}</td>
                <td className="mono standings-pts">{r.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default App
