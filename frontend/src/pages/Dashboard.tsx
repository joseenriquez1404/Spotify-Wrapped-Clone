import { useEffect, useState } from 'react'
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

const RANGES: { value: TimeRange; label: string }[] = [
  { value: 'short_term', label: 'Últimas 4 semanas' },
  { value: 'medium_term', label: 'Últimos 6 meses' },
  { value: 'long_term', label: 'Todo el tiempo' },
]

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
  const [artists, setArtists] = useState<Artist[] | null>(null)
  const [tracks, setTracks] = useState<Track[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [unauthorized, setUnauthorized] = useState(false)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    Promise.all([getTopArtists(token, range), getTopTracks(token, range)])
      .then(([a, t]) => {
        if (cancelled) return
        setArtists(a.items)
        setTracks(t.items)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof UnauthorizedError) {
          tokenStore.clear()
          setUnauthorized(true)
        } else {
          setError(err instanceof Error ? err.message : 'Error desconocido')
        }
      })
    return () => {
      cancelled = true
    }
  }, [token, range])

  if (!token || unauthorized) return <Navigate to="/" replace />

  const loading = !artists && !tracks && !error

  function changeRange(next: TimeRange) {
    setArtists(null)
    setTracks(null)
    setError(null)
    setRange(next)
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">
          Tu <span className="text-primary">Spotify</span> Wrapped
        </h1>
        <nav className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <Button
              key={r.value}
              size="sm"
              variant={r.value === range ? 'default' : 'secondary'}
              onClick={() => changeRange(r.value)}
            >
              {r.label}
            </Button>
          ))}
        </nav>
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
