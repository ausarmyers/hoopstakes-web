'use client'

import { useMemo, useState } from 'react'
import { LocateFixed, MapPin, Navigation, Search } from 'lucide-react'

type Court = {
  id: string
  name: string
  city: string
  type: 'indoor' | 'outdoor' | 'hybrid'
  lat: number
  lng: number
}

// Public subset of the app's data/courts.ts. Check-in QR codes are intentionally omitted.
const COURTS: Court[] = [
  { id: 'usd-wellness', name: 'USD Wellness Center Gym', city: 'San Diego', type: 'indoor', lat: 32.7729, lng: -117.1866 },
  { id: 'linda-vista', name: 'Linda Vista Basketball Court', city: 'San Diego', type: 'outdoor', lat: 32.7925, lng: -117.1702 },
  { id: 'mission-valley-ymca', name: 'Mission Valley YMCA', city: 'San Diego', type: 'hybrid', lat: 32.7635, lng: -117.1924 },
  { id: 'brian-piccolo', name: 'Brian Piccolo Basketball Court', city: 'Broward', type: 'outdoor', lat: 26.03393, lng: -80.26925 },
  { id: 'flamingo-park-sunrise', name: 'Flamingo Park (Sunrise)', city: 'Broward', type: 'outdoor', lat: 26.132086, lng: -80.3207237 },
  { id: 'flamingo-park', name: 'Flamingo Park', city: 'Miami', type: 'outdoor', lat: 25.78425, lng: -80.1379 },
  { id: 'suniland-park', name: 'Suniland Park Basketball Court', city: 'Miami', type: 'outdoor', lat: 25.6506587, lng: -80.3302107 },
  { id: 'columbus-park-nyc', name: 'Columbus Park Court', city: 'New York', type: 'outdoor', lat: 40.71498, lng: -74.0001 },
  { id: 'grand-street-nyc', name: 'Grand Street Basketball Court', city: 'New York', type: 'outdoor', lat: 40.7174785, lng: -73.9937574 },
]

const CITIES = ['All', ...Array.from(new Set(COURTS.map((c) => c.city)))]

function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

export function CourtFinder() {
  const [city, setCity] = useState('All')
  const [query, setQuery] = useState('')
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState<string | null>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = COURTS.filter(
      (c) => (city === 'All' || c.city === city) && (!q || `${c.name} ${c.city}`.toLowerCase().includes(q)),
    ).map((c) => ({ ...c, miles: origin ? milesBetween(origin, c) : null }))
    if (origin) list.sort((a, b) => (a.miles ?? 0) - (b.miles ?? 0))
    return list
  }, [city, query, origin])

  function locate() {
    if (!('geolocation' in navigator)) {
      setLocError('Location is not supported in this browser.')
      return
    }
    setLocating(true)
    setLocError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setCity('All')
        setLocating(false)
      },
      () => {
        setLocError('Could not get your location. Check your browser permissions.')
        setLocating(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  return (
    <div className="rounded-[2rem] border border-line bg-paper p-5 shadow-[0_20px_60px_rgba(122,92,46,0.1)] sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search courts</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by court or city"
            className="w-full rounded-full border border-line bg-cream py-3 pl-11 pr-4 text-ink placeholder:text-ink-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </label>
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-cream transition hover:bg-brand disabled:opacity-60"
        >
          <LocateFixed className="h-4 w-4" />
          {locating ? 'Locating...' : origin ? 'Sorted by distance' : 'Near me'}
        </button>
      </div>

      {locError && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {locError}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by city">
        {CITIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={city === c}
            onClick={() => setCity(c)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              city === c ? 'border-brand bg-brand text-white' : 'border-line bg-cream text-ink-soft hover:border-ink/30 hover:text-ink'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm text-ink-soft" aria-live="polite">
        {results.length} {results.length === 1 ? 'court' : 'courts'}
      </p>

      {results.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-line p-8 text-center text-ink-soft">
          No courts match yet. We are adding new cities, so follow us for updates.
        </div>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((c) => (
            <li
              key={c.id}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-cream p-5 transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_10px_30px_rgba(255,107,53,0.15)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-brand-ink">
                    {c.type}
                  </span>
                  {c.miles !== null && <span className="text-xs font-semibold text-ink-soft">{c.miles < 10 ? c.miles.toFixed(1) : Math.round(c.miles)} mi</span>}
                </div>
                <h3 className="mt-3 text-lg font-bold leading-snug">{c.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-soft">
                  <MapPin className="h-3.5 w-3.5" /> {c.city}
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink hover:text-brand"
              >
                <Navigation className="h-4 w-4" /> Directions
              </a>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-5 text-xs text-ink-soft">Your location stays in your browser and is only used to sort courts by distance.</p>
    </div>
  )
}
