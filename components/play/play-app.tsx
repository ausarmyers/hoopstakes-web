'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  sendEmailVerification,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { doc, getDoc, onSnapshot, type DocumentData } from 'firebase/firestore'
import { LocateFixed } from 'lucide-react'
import { auth, db } from '@/lib/firebase'
import {
  CITIES,
  COURTS,
  MATCH_CITIES,
  POSITIONS,
  describeError,
  fetchBoard,
  fetchMyRank,
  isObjectionable,
  milesBetween,
  normalizeUsername,
  rowFromProfile,
  saveProfile,
  submitMatch,
  usernameOwner,
  validateUsername,
  type BoardKind,
  type BoardRow,
  type Court,
  type Position,
  type SubmitResult,
} from '@/lib/play'

const card = 'rounded-3xl border border-line bg-paper p-5 shadow-[0_10px_30px_rgba(122,92,46,0.08)]'
const field =
  'w-full rounded-xl border border-line bg-cream px-4 py-3 text-base text-ink placeholder:text-ink-soft/70 focus:border-brand focus:outline-none'
const labelCls = 'mb-1.5 block text-xs font-bold uppercase tracking-[0.15em] text-ink-soft'
const primaryBtn =
  'w-full rounded-full bg-brand px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-brand-ink disabled:cursor-not-allowed disabled:opacity-50'
const chip = (active: boolean) =>
  `rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
    active ? 'border-ink bg-ink text-cream' : 'border-line bg-cream text-ink-soft hover:border-ink hover:text-ink'
  }`

type Account = { uid: string; email: string | null; isAnonymous: boolean }

export function PlayApp() {
  const [account, setAccount] = useState<Account | null>(null)
  const [ready, setReady] = useState(false)
  const [loaded, setLoaded] = useState<{ uid: string; data: DocumentData | null } | null>(null)
  const [sessionFailed, setSessionFailed] = useState(false)
  const [boardVersion, setBoardVersion] = useState(0)

  const sync = useCallback(() => {
    const u = auth.currentUser
    if (!u) return
    setAccount({ uid: u.uid, email: u.email, isAnonymous: u.isAnonymous })
    setReady(true)
  }, [])

  const profileUid = account && !account.isAnonymous ? account.uid : null
  // Live, so server-written fields (leo seeded by initUserStats, confirmed results) show up without a reload.
  useEffect(() => {
    if (!profileUid) return
    return onSnapshot(
      doc(db, 'users', profileUid),
      (snap) => setLoaded({ uid: profileUid, data: snap.exists() ? snap.data() : null }),
      () => setLoaded({ uid: profileUid, data: null }),
    )
  }, [profileUid])
  const profile = profileUid && loaded?.uid === profileUid ? loaded.data : null
  const profileLoading = Boolean(profileUid) && loaded?.uid !== profileUid

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        if (u) return void sync()
        setAccount(null)
        // Profiles are readable only with a session, so browse anonymously like the native app does on first launch.
        signInAnonymously(auth).catch(() => {
          setSessionFailed(true)
          setReady(true)
        })
      }),
    [sync],
  )

  const signedIn = Boolean(account && !account.isAnonymous)
  const complete = signedIn && profile?.profileComplete === true

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">HoopStakes on the web</p>
        <h1 className="mt-1 font-display text-5xl uppercase leading-none tracking-tight text-ink">
          {complete ? 'Your court' : 'Get on the board'}
        </h1>
        <p className="mt-3 text-ink-soft">
          One HoopStakes account for web and app. Sign in with the same email in the app and everything carries over. Free.
        </p>
      </header>

      {!ready || profileLoading ? (
        <div className={`${card} animate-pulse text-ink-soft`}>Loading…</div>
      ) : !signedIn ? (
        <AuthCard onDone={sync} />
      ) : !complete ? (
        <ProfileForm
          uid={account!.uid}
          existing={profile}
          onSaved={() => setBoardVersion((v) => v + 1)}
        />
      ) : (
        <AccountSummary
          email={account!.email}
          profile={profile!}
          onSignOut={async () => {
            await signOut(auth)
          }}
        />
      )}

      {complete ? (
        <LogMatch uid={account!.uid} onSubmitted={() => setBoardVersion((v) => v + 1)} />
      ) : (
        <section className={card}>
          <h2 className="font-display text-2xl uppercase tracking-wide text-ink">Log a 1v1</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {signedIn ? 'Finish your profile to log games.' : 'Create your account to log games against other players.'}
          </p>
        </section>
      )}

      <Leaderboard
        sessionReady={Boolean(account) && !sessionFailed}
        uid={complete ? account!.uid : null}
        profile={complete ? profile : null}
        version={boardVersion}
      />
    </div>
  )
}

function AuthCard({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<'signup' | 'signin'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, trimmed, password)
      } else if (auth.currentUser?.isAnonymous) {
        // Upgrade the browsing session in place, same as native lib/accountLink.ts.
        const res = await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(trimmed, password))
        void sendEmailVerification(res.user).catch(() => undefined)
      } else {
        const res = await createUserWithEmailAndPassword(auth, trimmed, password)
        void sendEmailVerification(res.user).catch(() => undefined)
      }
      setPassword('')
      onDone()
    } catch (err) {
      setError(describeError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={card}>
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-full border border-line bg-cream p-1">
        {(['signup', 'signin'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m)
              setError(null)
            }}
            className={`rounded-full py-2 text-sm font-bold uppercase tracking-wide transition ${
              mode === m ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {m === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className={labelCls}>Email</label>
          <input id="email" type="email" autoComplete="email" inputMode="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
        </div>
        <div>
          <label htmlFor="password" className={labelCls}>{mode === 'signup' ? 'Password (min 6 characters)' : 'Password'}</label>
          <input
            id="password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            className={field}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className={primaryBtn}>
          {busy ? 'One sec…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
        <p className="text-xs text-ink-soft">
          Next you pick your @handle and city. By continuing you agree to the{' '}
          <a href="/terms" className="underline">Terms</a> and <a href="/privacy" className="underline">Privacy Policy</a>.
        </p>
      </form>
    </section>
  )
}

type NameStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'error'

function ProfileForm({ uid, existing, onSaved }: { uid: string; existing: DocumentData | null; onSaved: () => void }) {
  const existingCity = String(existing?.city ?? '')
  const [username, setUsername] = useState(String(existing?.username ?? ''))
  const [nameStatus, setNameStatus] = useState<NameStatus>('idle')
  const [displayName, setDisplayName] = useState(String(existing?.displayName ?? ''))
  const [city, setCity] = useState<string>(
    (CITIES as readonly string[]).includes(existingCity) ? existingCity : existing?.customCity ? 'Other' : '',
  )
  const [customCity, setCustomCity] = useState(String(existing?.customCity ?? ''))
  const [position, setPosition] = useState<Position | ''>(
    (POSITIONS as readonly string[]).includes(existing?.positionAbbr) ? (existing!.positionAbbr as Position) : '',
  )
  const [ageStr, setAgeStr] = useState(typeof existing?.age === 'number' ? String(existing.age) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const name = normalizeUsername(username)
    if (!name) return setNameStatus('idle')
    if (validateUsername(name)) return setNameStatus('invalid')
    setNameStatus('checking')
    let alive = true
    const timer = setTimeout(() => {
      usernameOwner(name)
        .then((owner) => alive && setNameStatus(!owner || owner === uid ? 'available' : 'taken'))
        .catch(() => alive && setNameStatus('error'))
    }, 450)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [username, uid])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nameError = validateUsername(username)
    if (nameError) return setError(nameError)
    if (nameStatus === 'taken') return setError('That username is taken. Try another.')
    const dn = displayName.trim()
    if (dn.length < 2) return setError('Display name needs at least 2 characters.')
    if (/^\d/.test(dn)) return setError('Display names cannot start with a number.')
    if (isObjectionable(dn)) return setError('Please choose a different display name.')
    if (!city) return setError('Pick your city. Rankings are by city.')
    const other = city === 'Other'
    const custom = customCity.trim()
    if (other && custom.length < 2) return setError('Enter your city (at least 2 characters).')
    if (!position) return setError('Pick your position.')
    const age = /^\d{1,3}$/.test(ageStr) ? parseInt(ageStr, 10) : NaN
    if (!Number.isInteger(age) || age < 13) return setError('You must be 13 or older to play.')

    setBusy(true)
    setError(null)
    const result = await saveProfile(uid, existing, {
      username,
      displayName: dn,
      city: other ? custom : city,
      ...(other ? { customCity: custom } : {}),
      position,
      age,
    })
    setBusy(false)
    if (result === 'taken') {
      setNameStatus('taken')
      return setError('Someone just claimed that username. Try another.')
    }
    if (result === 'error') return setError('Could not save. Check your connection and try again.')
    onSaved()
  }

  const nameHint: Record<NameStatus, string | null> = {
    idle: null,
    checking: 'Checking…',
    available: `@${normalizeUsername(username)} is yours`,
    taken: 'That username is taken. Try another.',
    invalid: validateUsername(username),
    error: 'Could not check right now. You can still try to save.',
  }

  return (
    <section className={card}>
      <h2 className="font-display text-2xl uppercase tracking-wide text-ink">Set up your profile</h2>
      <p className="mt-1 text-sm text-ink-soft">This is the same profile the app uses.</p>
      <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
        <div>
          <label htmlFor="username" className={labelCls}>Username</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft">@</span>
            <input
              id="username"
              className={`${field} pl-8 ${nameStatus === 'taken' ? 'border-red-600' : ''}`}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={21}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="pick_a_handle"
            />
          </div>
          {nameHint[nameStatus] && (
            <p className={`mt-1.5 text-xs font-semibold ${nameStatus === 'available' ? 'text-green-700' : nameStatus === 'checking' ? 'text-ink-soft' : 'text-red-700'}`}>
              {nameHint[nameStatus]}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="displayName" className={labelCls}>Display name</label>
          <input id="displayName" className={field} value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={20} placeholder="Your hooper name" />
        </div>
        <div>
          <span className={labelCls}>City</span>
          <div className="flex flex-wrap gap-2">
            {[...CITIES, 'Other'].map((c) => (
              <button key={c} type="button" onClick={() => setCity(c)} className={chip(city === c)}>
                {c}
              </button>
            ))}
          </div>
          {city === 'Other' && (
            <>
              <input className={`${field} mt-2`} value={customCity} onChange={(e) => setCustomCity(e.target.value)} placeholder="Your city" />
              <p className="mt-1.5 text-xs text-ink-soft">City rankings and match logging cover launch cities only for now.</p>
            </>
          )}
        </div>
        <div>
          <span className={labelCls}>Position</span>
          <div className="flex flex-wrap gap-2">
            {POSITIONS.map((p) => (
              <button key={p} type="button" onClick={() => setPosition(p)} className={chip(position === p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="age" className={labelCls}>Age</label>
          <input id="age" inputMode="numeric" className={field} value={ageStr} onChange={(e) => setAgeStr(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="13+" />
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={busy || nameStatus === 'checking' || nameStatus === 'taken' || nameStatus === 'invalid'}
          className={primaryBtn}
        >
          {busy ? 'Saving…' : 'Claim handle'}
        </button>
      </form>
    </section>
  )
}

function AccountSummary({ email, profile, onSignOut }: { email: string | null; profile: DocumentData; onSignOut: () => Promise<void> }) {
  const leo = profile.leo as { score?: number; wins?: number; losses?: number; totalGames?: number } | undefined
  const games = Number(leo?.totalGames ?? 0)
  return (
    <section className={card}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-3xl uppercase leading-none text-ink">{String(profile.displayName ?? '')}</p>
          <p className="mt-1 text-sm font-semibold text-ink-soft">
            {profile.username ? `@${profile.username} · ` : ''}
            {String(profile.city ?? '')} · {String(profile.positionAbbr ?? '')}
          </p>
        </div>
        <button type="button" onClick={onSignOut} className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-bold uppercase text-ink-soft hover:border-ink hover:text-ink">
          Sign out
        </button>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        <Stat label="LEO" value={leo?.score != null ? String(leo.score) : '–'} />
        <Stat label="Wins" value={String(leo?.wins ?? 0)} />
        <Stat label="Losses" value={String(leo?.losses ?? 0)} />
      </dl>
      <p className="mt-3 text-xs text-ink-soft">
        {games === 0 ? 'No confirmed games yet.' : games < 3 ? `Calibrating: ${games} of 3 confirmed games.` : `${games} confirmed games.`}{' '}
        Open the HoopStakes app and sign in with {email ?? 'this email'} to use the same account.
      </p>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-cream py-3">
      <dt className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ink-soft">{label}</dt>
      <dd className="font-display text-3xl text-ink">{value}</dd>
    </div>
  )
}

type Opponent = { uid: string; displayName: string; username: string }

function LogMatch({ uid, onSubmitted }: { uid: string; onSubmitted: () => void }) {
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState<string | null>(null)
  const [court, setCourt] = useState<Court | null>(null)
  const [pickedBy, setPickedBy] = useState<'location' | 'manual'>('manual')
  const [oppName, setOppName] = useState('')
  const [opponent, setOpponent] = useState<Opponent | null>(null)
  const [oppStatus, setOppStatus] = useState<string | null>(null)
  const [mine, setMine] = useState('')
  const [theirs, setTheirs] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<(SubmitResult & { opponent: Opponent; won: boolean }) | null>(null)
  const keyRef = useRef<string>(crypto.randomUUID())

  const courts = useMemo(() => {
    const list = COURTS.filter((c) => MATCH_CITIES.includes(c.city)).map((c) => ({ ...c, miles: origin ? milesBetween(origin, c) : null }))
    if (origin) list.sort((a, b) => (a.miles ?? 0) - (b.miles ?? 0))
    return list
  }, [origin])

  const locate = () => {
    if (!('geolocation' in navigator)) return setLocError('Location is not available in this browser. Pick your court below.')
    setLocating(true)
    setLocError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setOrigin(here)
        const nearest = COURTS.filter((c) => MATCH_CITIES.includes(c.city)).sort((a, b) => milesBetween(here, a) - milesBetween(here, b))[0]
        setCourt(nearest)
        setPickedBy('location')
        setLocating(false)
      },
      () => {
        setLocError('Location was not shared. Pick your court below.')
        setLocating(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  useEffect(() => {
    setOpponent(null)
    const name = normalizeUsername(oppName)
    if (!name) return setOppStatus(null)
    if (validateUsername(name)) return setOppStatus('Enter their exact @username.')
    setOppStatus('Looking up…')
    let alive = true
    const timer = setTimeout(async () => {
      try {
        const owner = await usernameOwner(name)
        if (!alive) return
        if (!owner) return setOppStatus(`No player with @${name}.`)
        if (owner === uid) return setOppStatus('That is you. Enter your opponent.')
        const snap = await getDoc(doc(db, 'users', owner))
        if (!alive) return
        const data = snap.data()
        if (!data?.profileComplete) return setOppStatus(`@${name} has not finished their profile yet.`)
        setOpponent({ uid: owner, username: name, displayName: String(data.displayName ?? name) })
        setOppStatus(null)
      } catch {
        if (alive) setOppStatus('Could not look up that player. Try again.')
      }
    }, 450)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [oppName, uid])

  const my = /^\d{1,2}$/.test(mine) ? parseInt(mine, 10) : NaN
  const their = /^\d{1,2}$/.test(theirs) ? parseInt(theirs, 10) : NaN
  const scoresSet = Number.isInteger(my) && Number.isInteger(their)
  const won = scoresSet && my > their
  const winnerScore = Math.max(my, their)
  const scoreError = !scoresSet
    ? null
    : my === their
      ? 'Games cannot end tied.'
      : winnerScore < 11 || winnerScore > 30
        ? 'The winner must score between 11 and 30.'
        : null

  const submit = async () => {
    if (!court) return setError('Pick the court you played at.')
    if (!opponent) return setError('Enter your opponent’s @username.')
    if (!scoresSet) return setError('Enter both scores.')
    if (scoreError) return setError(scoreError)
    setBusy(true)
    setError(null)
    try {
      const res = await submitMatch({ opponentUid: opponent.uid, myScore: my, opponentScore: their, iWon: won, court, idempotencyKey: keyRef.current })
      keyRef.current = crypto.randomUUID()
      setResult({ ...res, opponent, won })
      setMine('')
      setTheirs('')
      onSubmitted()
    } catch (err) {
      setError(describeError(err))
    } finally {
      setBusy(false)
    }
  }

  if (result) {
    const confirmed = result.status === 'confirmed'
    return (
      <section className={card}>
        <h2 className="font-display text-2xl uppercase tracking-wide text-ink">{confirmed ? 'Loss recorded' : 'Sent for confirmation'}</h2>
        <p className="mt-2 text-sm text-ink">
          {confirmed
            ? `Your loss to @${result.opponent.username} is confirmed and counts now. They can still dispute the score.`
              : `Unverified until @${result.opponent.username} confirms it in the HoopStakes app. If they don't respond within 24 hours, it confirms automatically and LEO updates.`}
        </p>
        <p className="mt-2 text-xs text-ink-soft">Logged from the web: no court QR or location proof is attached.</p>
        <button type="button" onClick={() => setResult(null)} className={`${primaryBtn} mt-4`}>
          Log another game
        </button>
      </section>
    )
  }

  return (
    <section className={card}>
      <h2 className="font-display text-2xl uppercase tracking-wide text-ink">Log a 1v1</h2>
      <p className="mt-1 text-sm text-ink-soft">Your opponent confirms in the app, or it confirms automatically after 24 hours. Reporting your own loss counts right away.</p>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className={labelCls}>Court</span>
          <button type="button" onClick={locate} disabled={locating} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-brand-ink disabled:opacity-50">
            <LocateFixed className="h-3.5 w-3.5" />
            {locating ? 'Locating…' : 'Use my location'}
          </button>
        </div>
        <div className="grid gap-2">
          {courts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCourt(c)
                setPickedBy('manual')
              }}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                court?.id === c.id ? 'border-brand bg-brand-tint' : 'border-line bg-cream hover:border-ink'
              }`}
            >
              <span>
                <span className="block text-sm font-semibold text-ink">{c.name}</span>
                <span className="block text-xs text-ink-soft">{c.city}</span>
              </span>
              {c.miles != null && <span className="text-xs font-semibold text-ink-soft">{c.miles < 10 ? c.miles.toFixed(1) : Math.round(c.miles)} mi</span>}
            </button>
          ))}
        </div>
        {locError && <p className="mt-1.5 text-xs font-semibold text-red-700">{locError}</p>}
        {court && (
          <p className="mt-1.5 text-xs text-ink-soft">
            {pickedBy === 'location' ? 'Nearest court to your location.' : 'Picked manually.'} Your location is not checked or sent.
          </p>
        )}
        <p className="mt-1.5 text-xs text-ink-soft">Logging is open in San Diego, Miami and Broward. New York courts are not accepted yet.</p>
      </div>

      <div className="mt-5">
        <label htmlFor="opp" className={labelCls}>Opponent</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft">@</span>
          <input id="opp" className={`${field} pl-8`} value={oppName} onChange={(e) => setOppName(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="their_username" />
        </div>
        {opponent ? (
          <p className="mt-1.5 text-xs font-semibold text-green-700">Playing {opponent.displayName} (@{opponent.username})</p>
        ) : (
          oppStatus && <p className="mt-1.5 text-xs font-semibold text-ink-soft">{oppStatus}</p>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="mine" className={labelCls}>Your score</label>
          <input id="mine" inputMode="numeric" className={field} value={mine} onChange={(e) => setMine(e.target.value.replace(/\D/g, '').slice(0, 2))} />
        </div>
        <div>
          <label htmlFor="theirs" className={labelCls}>Their score</label>
          <input id="theirs" inputMode="numeric" className={field} value={theirs} onChange={(e) => setTheirs(e.target.value.replace(/\D/g, '').slice(0, 2))} />
        </div>
      </div>
      {scoresSet && !scoreError && (
        <p className="mt-2 text-sm font-semibold text-ink">
          {won ? `You won ${my}–${their}` : `You lost ${their}–${my}. Reporting your own loss confirms it right away.`}
        </p>
      )}
      {scoreError && <p className="mt-2 text-xs font-semibold text-red-700">{scoreError}</p>}

      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      <button type="button" onClick={submit} disabled={busy} className={`${primaryBtn} mt-5`}>
        {busy ? 'Sending…' : 'Submit result'}
      </button>
    </section>
  )
}

function Leaderboard({ sessionReady, uid, profile, version }: { sessionReady: boolean; uid: string | null; profile: DocumentData | null; version: number }) {
  const myCity = profile && (CITIES as readonly string[]).includes(String(profile.city)) ? String(profile.city) : null
  const [city, setCity] = useState<string>(myCity ?? CITIES[0])
  const [kind, setKind] = useState<BoardKind>('leo')
  const [rows, setRows] = useState<BoardRow[] | null>(null)
  const [me, setMe] = useState<{ row: BoardRow; rank: number } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (myCity) setCity(myCity)
  }, [myCity])

  useEffect(() => {
    if (!sessionReady) return
    let alive = true
    setRows(null)
    setMe(null)
    setError(false)
    const blocked: string[] = Array.isArray(profile?.blockedUsers) ? profile!.blockedUsers : []
    ;(async () => {
      try {
        const list = (await fetchBoard(city, kind)).filter((r) => !blocked.includes(r.uid) && (kind === 'leo' || r.games > 0))
        if (!alive) return
        setRows(list)
        if (!uid || !profile?.leo || profile.city !== city || list.some((r) => r.uid === uid)) return
        const row = rowFromProfile(uid, profile)
        const value = kind === 'leo' ? row.score : row.games
        if (kind === 'active' && value === 0) return
        const rank = await fetchMyRank(city, kind, value).catch(() => null)
        if (alive && rank) setMe({ row, rank })
      } catch {
        if (alive) setError(true)
      }
    })()
    return () => {
      alive = false
    }
  }, [sessionReady, city, kind, uid, profile, version])

  return (
    <section id="rankings" className={`${card} scroll-mt-20`}>
      <h2 className="font-display text-2xl uppercase tracking-wide text-ink">City rankings</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {CITIES.map((c) => (
          <button key={c} type="button" onClick={() => setCity(c)} className={chip(city === c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-full border border-line bg-cream p-1">
        {(
          [
            ['leo', 'LEO all-time'],
            ['active', 'Most active'],
          ] as const
        ).map(([k, text]) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`rounded-full py-2 text-xs font-bold uppercase tracking-wide transition ${kind === k ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink'}`}
          >
            {text}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-soft">
        {kind === 'leo' ? 'Ranked by LEO score from confirmed games.' : 'Ranked by confirmed games played.'}
      </p>

      <div className="mt-4">
        {!sessionReady ? (
          <p className="text-sm text-ink-soft">Sign in to see rankings.</p>
        ) : error ? (
          <p className="text-sm text-ink-soft">Rankings could not load right now. Try again in a moment.</p>
        ) : rows === null ? (
          <p className="animate-pulse text-sm text-ink-soft">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="rounded-2xl bg-cream px-4 py-6 text-center text-sm text-ink-soft">
            {kind === 'leo' ? `No ranked players in ${city} yet.` : `No confirmed games in ${city} yet.`}
            {!uid && ' Create your account and be the first.'}
          </p>
        ) : (
          <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {rows.map((r) => (
              <BoardLine key={r.uid} rank={placeLabel(rows, kind, r)} row={r} kind={kind} mine={r.uid === uid} />
            ))}
            {me && <BoardLine rank={placeLabel(rows, kind, me.row, me.rank)} row={me.row} kind={kind} mine gap />}
          </ol>
        )}
        {uid && profile && profile.city !== city && rows && (
          <p className="mt-2 text-xs text-ink-soft">You are ranked in {String(profile.city)}.</p>
        )}
      </div>
    </section>
  )
}

// Equal values share a place ("T1"), matching how the off-board rank is counted.
function placeLabel(rows: BoardRow[], kind: BoardKind, row: BoardRow, place?: number) {
  const value = (r: BoardRow) => (kind === 'leo' ? r.score : r.games)
  const rank = place ?? rows.filter((r) => value(r) > value(row)).length + 1
  const tied = rows.some((r) => r.uid !== row.uid && value(r) === value(row))
  return `${tied ? 'T' : ''}${rank}`
}

function BoardLine({ rank, row, kind, mine, gap }: { rank: string; row: BoardRow; kind: BoardKind; mine: boolean; gap?: boolean }) {
  return (
    <li className={`flex items-center gap-3 px-4 py-3 ${mine ? 'bg-brand-tint' : 'bg-cream'} ${gap ? 'border-t-2 border-dashed border-line' : ''}`}>
      <span className="w-10 shrink-0 font-display text-xl text-ink-soft">{rank}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">
          {row.displayName}
          {mine && <span className="ml-1.5 text-xs font-bold uppercase text-brand-ink">You</span>}
        </span>
        {row.username && <span className="block truncate text-xs text-ink-soft">@{row.username}</span>}
      </span>
      <span className="text-right">
        <span className="block font-display text-2xl leading-none text-ink">{kind === 'leo' ? row.score : row.games}</span>
        <span className="block text-[0.6rem] font-bold uppercase tracking-wider text-ink-soft">
          {kind === 'leo' ? (row.calibrating ? 'Calibrating' : 'LEO') : row.games === 1 ? 'Game' : 'Games'}
        </span>
      </span>
    </li>
  )
}
