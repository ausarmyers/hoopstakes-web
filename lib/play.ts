import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from '@/lib/firebase'

// Mirrors the native app (lib/constants.ts, data/courts.ts, lib/username.ts, lib/contentFilter.ts). Keep in sync.
export const CITIES = ['San Diego', 'Miami', 'Broward', 'New York'] as const
// submitMatchResult accepts only these (functions/src/index.ts ACTIVE_CITIES).
export const MATCH_CITIES: readonly string[] = ['San Diego', 'Miami', 'Broward']
export const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C'] as const
export type Position = (typeof POSITIONS)[number]

export type Court = { id: string; name: string; city: string; lat: number; lng: number; hasAdmin: boolean }

export const COURTS: Court[] = [
  { id: 'usd-wellness', name: 'USD Wellness Center Gym', city: 'San Diego', lat: 32.7729, lng: -117.1866, hasAdmin: true },
  { id: 'linda-vista', name: 'Linda Vista Basketball Court', city: 'San Diego', lat: 32.7925, lng: -117.1702, hasAdmin: false },
  { id: 'mission-valley-ymca', name: 'Mission Valley YMCA', city: 'San Diego', lat: 32.7635, lng: -117.1924, hasAdmin: true },
  { id: 'brian-piccolo', name: 'Brian Piccolo Basketball Court', city: 'Broward', lat: 26.03393, lng: -80.26925, hasAdmin: false },
  { id: 'flamingo-park-sunrise', name: 'Flamingo Park (Sunrise)', city: 'Broward', lat: 26.132086, lng: -80.3207237, hasAdmin: false },
  { id: 'flamingo-park', name: 'Flamingo Park', city: 'Miami', lat: 25.78425, lng: -80.1379, hasAdmin: false },
  { id: 'suniland-park', name: 'Suniland Park Basketball Court', city: 'Miami', lat: 25.6506587, lng: -80.3302107, hasAdmin: false },
  { id: 'columbus-park-nyc', name: 'Columbus Park Court', city: 'New York', lat: 40.71498, lng: -74.0001, hasAdmin: false },
  { id: 'grand-street-nyc', name: 'Grand Street Basketball Court', city: 'New York', lat: 40.7174785, lng: -73.9937574, hasAdmin: false },
]

export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

const PREFIX_TERMS = ['fuck', 'shit', 'nigg', 'fagg', 'cunt', 'bitch', 'whore', 'slut', 'rapist', 'nazi', 'hitler', 'retard', 'pussy', 'tranny']
const EXACT_TERMS = ['fag', 'kike', 'spic', 'chink', 'coon', 'dyke', 'rape']
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's' }
const BAD = new RegExp(`(?:^|\\s)(?:(?:${PREFIX_TERMS.join('|')})|(?:${EXACT_TERMS.join('|')})(?![a-z]))`)

export function isObjectionable(text: string) {
  return BAD.test(
    text
      .toLowerCase()
      .replace(/[013457@$]/g, (c) => LEET[c])
      .replace(/[^a-z]+/g, ' '),
  )
}

const USERNAME = /^[a-z0-9_]{3,20}$/
const RESERVED = new Set(['admin', 'administrator', 'hoopstakes', 'support', 'moderator', 'official', 'staff', 'system'])

export function normalizeUsername(raw: string) {
  return raw.trim().replace(/^@+/, '').toLowerCase()
}

export function validateUsername(raw: string): string | null {
  const name = normalizeUsername(raw)
  if (name.length < 3) return 'Use at least 3 characters.'
  if (name.length > 20) return 'Use 20 characters or fewer.'
  if (!USERNAME.test(name)) return 'Letters, numbers and underscores only.'
  if (RESERVED.has(name)) return 'That name is reserved.'
  if (isObjectionable(name.replace(/_/g, ' '))) return 'Please choose a different name.'
  return null
}

export async function usernameOwner(raw: string): Promise<string | null> {
  const snap = await getDoc(doc(db, 'usernames', normalizeUsername(raw)))
  return snap.exists() ? String(snap.data().uid ?? '') : null
}

export type ProfileInput = { username: string; displayName: string; city: string; customCity?: string; position: Position; age: number }

/**
 * Writes the same users/{uid} fields as native createUserProfile plus the usernames/{name} claim, in one batch.
 * usernames is create-only, so a name someone else holds fails the whole batch. Never writes server-owned fields.
 */
export async function saveProfile(uid: string, existing: DocumentData | null, input: ProfileInput): Promise<'ok' | 'taken' | 'error'> {
  const name = normalizeUsername(input.username)
  const previous = existing?.username ? normalizeUsername(String(existing.username)) : ''
  const batch = writeBatch(db)
  if (name !== previous) {
    batch.set(doc(db, 'usernames', name), { uid, createdAt: serverTimestamp() })
    if (previous) batch.delete(doc(db, 'usernames', previous))
  }
  batch.set(
    doc(db, 'users', uid),
    {
      username: name,
      displayName: input.displayName,
      city: input.city,
      ...(input.customCity ? { customCity: input.customCity } : {}),
      positionAbbr: input.position,
      age: input.age,
      profile: { displayName: input.displayName, city: input.city, position: input.position, age: input.age },
      profileComplete: true,
      ...(existing?.createdAt ? {} : { createdAt: new Date().toISOString() }),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
  try {
    await batch.commit()
    return 'ok'
  } catch (error) {
    if ((error as { code?: string }).code !== 'permission-denied') return 'error'
    try {
      const owner = await usernameOwner(name)
      return owner && owner !== uid ? 'taken' : 'error'
    } catch {
      return 'error'
    }
  }
}

export type BoardKind = 'leo' | 'active'
export type BoardRow = { uid: string; displayName: string; username: string; score: number; games: number; calibrating: boolean }

const BOARD_FIELD: Record<BoardKind, string> = { leo: 'leo.score', active: 'leo.gamesThisWeek' }

function toRow(id: string, data: DocumentData): BoardRow {
  const leo = data.leo ?? {}
  return {
    uid: id,
    displayName: String(data.displayName ?? data.profile?.displayName ?? 'A hooper'),
    username: String(data.username ?? ''),
    score: Number(leo.score ?? 0),
    games: Number(leo.gamesThisWeek ?? 0),
    calibrating: Number(leo.totalGames ?? 0) < 3,
  }
}

function cityQuery(city: string) {
  return [where('city', '==', city), where('profileComplete', '==', true)] as const
}

/** Same query as native home.tsx (top 10 by leo.score), or by leo.gamesThisWeek for the activity board. */
export async function fetchBoard(city: string, kind: BoardKind): Promise<BoardRow[]> {
  const snap = await getDocs(query(collection(db, 'users'), ...cityQuery(city), orderBy(BOARD_FIELD[kind], 'desc'), limit(10)))
  return snap.docs.map((d) => toRow(d.id, d.data()))
}

/** 1-based rank: players in the city with a strictly higher value, plus one. */
export async function fetchMyRank(city: string, kind: BoardKind, value: number): Promise<number> {
  // orderBy desc lets the count reuse the board's composite index.
  const snap = await getCountFromServer(
    query(collection(db, 'users'), ...cityQuery(city), where(BOARD_FIELD[kind], '>', value), orderBy(BOARD_FIELD[kind], 'desc')),
  )
  return snap.data().count + 1
}

export function rowFromProfile(uid: string, data: DocumentData) {
  return toRow(uid, data)
}

export function boardQuery(city: string, size: number) {
  return query(collection(db, 'users'), ...cityQuery(city), orderBy('leo.score', 'desc'), limit(size))
}

export function boardRows(docs: { id: string; data: () => DocumentData }[]) {
  return docs.map((d) => toRow(d.id, d.data()))
}

/** Counts straight from matches: logged since local midnight, and confirmed all-time. */
export async function fetchPulse() {
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  const [today, confirmed] = await Promise.all([
    getCountFromServer(query(collection(db, 'matches'), where('createdAt', '>=', Timestamp.fromDate(midnight)))),
    getCountFromServer(query(collection(db, 'matches'), where('status', '==', 'confirmed'))),
  ])
  return { today: today.data().count, confirmed: confirmed.data().count }
}

export type RecentRun = { id: string; winner: string; loser: string; winnerScore: number; loserScore: number; court: string }

/** Latest confirmed 1v1s. Filters client-side so it needs no extra composite index. */
export async function fetchRecentRuns(max = 8): Promise<RecentRun[]> {
  const snap = await getDocs(query(collection(db, 'matches'), orderBy('createdAt', 'desc'), limit(30)))
  const runs = snap.docs.filter((d) => d.data().status === 'confirmed').slice(0, max)
  const uids = [...new Set(runs.flatMap((d) => [String(d.data().winnerUid ?? ''), String(d.data().loserUid ?? '')]))].filter(Boolean)
  const names = new Map<string, string>()
  await Promise.all(
    uids.map(async (uid) => {
      const u = await getDoc(doc(db, 'users', uid)).catch(() => null)
      const data = u?.exists() ? u.data() : null
      names.set(uid, data?.username ? `@${data.username}` : String(data?.displayName ?? 'A hooper'))
    }),
  )
  return runs.map((d) => {
    const m = d.data()
    return {
      id: d.id,
      winner: names.get(String(m.winnerUid)) ?? 'A hooper',
      loser: names.get(String(m.loserUid)) ?? 'A hooper',
      winnerScore: Number(m.winnerScore ?? 0),
      loserScore: Number(m.loserScore ?? 0),
      court: COURTS.find((c) => c.id === m.courtId)?.name ?? String(m.courtCity ?? ''),
    }
  })
}

export type SubmitResult = { matchId: string; status: string; preview?: { delta: number; ranked: boolean; rankedNote: string | null } | null }

/** Same callable and payload as native app/match-confirm.tsx. No QR proof is sent from the web. */
export async function submitMatch(payload: {
  opponentUid: string
  myScore: number
  opponentScore: number
  iWon: boolean
  court: Court
  idempotencyKey: string
}): Promise<SubmitResult> {
  const callable = httpsCallable(functions, 'submitMatchResult')
  const res = await callable({
    opponentUid: payload.opponentUid,
    myScore: payload.myScore,
    opponentScore: payload.opponentScore,
    iWon: payload.iWon,
    courtId: payload.court.id,
    courtCity: payload.court.city,
    courtHasAdmin: payload.court.hasAdmin,
    courtQrCode: '',
    idempotencyKey: payload.idempotencyKey,
  })
  return res.data as SubmitResult
}

export function describeError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? ''
  const message = (error as { message?: string })?.message ?? ''
  switch (code) {
    case 'auth/email-already-in-use':
    case 'auth/credential-already-in-use':
      return 'That email already has an account. Sign in instead.'
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.'
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Check your connection and try again.'
    // Callable errors carry the server's own message (score range, cooldowns, city).
    case 'functions/invalid-argument':
    case 'functions/failed-precondition':
    case 'functions/resource-exhausted':
    case 'functions/permission-denied':
      return message
    default:
      return 'Something went wrong. Please try again.'
  }
}
