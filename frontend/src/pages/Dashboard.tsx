import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  UnauthorizedError,
  getTopArtists,
  getTopTracks,
  tokenStore,
} from '@/api/client'
import type { Artist, TimeRange, Track } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const RANGES: { value: TimeRange; label: string }[] = [
  { value: 'short_term', label: '4 semanas' },
  { value: 'medium_term', label: '6 meses' },
  { value: 'long_term', label: 'Siempre' },
]

interface TopData {
  artists: Artist[]
  tracks: Track[]
}

// The backend redirects here with the token in the URL fragment.
// Keep it in sessionStorage and strip it from the address bar.
function readToken(): string | null {
  const params = new URLSearchParams(window.location.hash.slice(1))
  if (params.get('error')) return null
  const fromHash = params.get('access_token')
  if (fromHash) {
    tokenStore.set(fromHash)
    history.replaceState(null, '', window.location.pathname)
    return fromHash
  }
  return tokenStore.get()
}

function Row({
  image,
  title,
  subtitle,
  href,
  rank,
  round,
}: {
  image: string | null
  title: string
  subtitle?: string
  href: string | null
  rank: number
  round?: boolean
}) {
  const body = (
    <>
      <span className="w-5 text-right text-sm text-muted-foreground">{rank}</span>
      {image ? (
        <img
          src={image}
          alt=""
          className={`size-12 object-cover ${round ? 'rounded-full' : 'rounded-md'}`}
        />
      ) : (
        <div className={`size-12 bg-accent ${round ? 'rounded-full' : 'rounded-md'}`} />
      )}
      <div className="min-w-0">
        <p className="truncate text-base font-bold">{title}</p>
        {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
      </div>
    </>
  )
  const cls = 'flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-accent'
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [token] = useState(readToken)
  const [range, setRange] = useState<TimeRange>('short_term')
  // In-memory cache per time range: switching back to a loaded range is instant.
  const [cache, setCache] = useState<Partial<Record<TimeRange, TopData>>>({})
  const [errors, setErrors] = useState<Partial<Record<TimeRange, string>>>({})
  const [unauthorized, setUnauthorized] = useState(false)
  const inFlight = useRef(new Set<TimeRange>())

  const load = useCallback(
    (r: TimeRange) => {
      if (!token || inFlight.current.has(r)) return
      inFlight.current.add(r)
      setErrors((e) => ({ ...e, [r]: undefined }))
      Promise.all([getTopArtists(token, r), getTopTracks(token, r)])
        .then(([a, t]) => {
          setCache((c) => ({ ...c, [r]: { artists: a.items, tracks: t.items } }))
        })
        .catch((err: unknown) => {
          inFlight.current.delete(r)
          if (err instanceof UnauthorizedError) {
            tokenStore.clear()
            setUnauthorized(true)
          } else {
            const msg = err instanceof Error ? err.message : 'Error desconocido'
            setErrors((e) => ({ ...e, [r]: msg }))
          }
        })
    },
    [token],
  )

  // Prefetch every time range on mount (the active one goes first), so switching
  // tabs never waits for the network.
  useEffect(() => {
    RANGES.forEach((r) => load(r.value))
  }, [load])

  if (!token || unauthorized) return <Navigate to="/" replace />

  const data = cache[range]
  const error = errors[range]
  const loading = !data && !error
  const artists = data?.artists
  const tracks = data?.tracks

  function logout() {
    tokenStore.clear()
    setUnauthorized(true)
  }

  function changeRange(next: TimeRange) {
    setRange(next)
    if (!(next in cache)) load(next) // retry if the earlier request failed
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">
          Tu <span className="text-primary">Spotify</span> Wrapped
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={range} onValueChange={(v) => changeRange(v as TimeRange)}>
            <TabsList className="group-data-horizontal/tabs:h-12 gap-1 rounded-full bg-secondary p-1">
              {RANGES.map((r) => (
                <TabsTrigger
                  key={r.value}
                  value={r.value}
                  className="rounded-full px-5 text-sm font-bold text-muted-foreground after:hidden data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground"
                >
                  {r.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button
            size="sm"
            onClick={logout}
            className="h-12 rounded-full px-6 text-sm normal-case tracking-normal bg-destructive text-black hover:bg-destructive/85"
          >
            Cerrar sesión
          </Button>
        </div>
      </header>

      {error && <p className="mb-4 text-destructive">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Top artistas</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ListSkeleton />
            ) : (
              artists?.map((a, i) => (
                <Row
                  key={a.id}
                  rank={i + 1}
                  round
                  image={a.image_url}
                  title={a.name}
                  href={a.spotify_url}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Top canciones</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ListSkeleton />
            ) : (
              tracks?.map((t, i) => (
                <Row
                  key={t.id}
                  rank={i + 1}
                  image={t.album_image_url}
                  title={t.name}
                  subtitle={t.artists.map((a) => a.name).join(', ')}
                  href={t.spotify_url}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
