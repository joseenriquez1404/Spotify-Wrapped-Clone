import type { TimeRange, TopArtistsResponse, TopTracksResponse } from './types'

// 127.0.0.1 (not localhost) so the OAuth state cookie matches REDIRECT_URI.
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:3000'

const TOKEN_KEY = 'access_token'

export class UnauthorizedError extends Error {
  constructor() {
    super('Token expirado o inválido')
  }
}

export const loginUrl = `${API_URL}/auth/login`

export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
}

async function get<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.status === 401) throw new UnauthorizedError()
  if (!res.ok) throw new Error(`Error en la petición (${res.status})`)
  return res.json() as Promise<T>
}

export const getTopTracks = (token: string, timeRange: TimeRange, limit = 10) =>
  get<TopTracksResponse>(`/top/tracks?time_range=${timeRange}&limit=${limit}`, token)

export const getTopArtists = (token: string, timeRange: TimeRange, limit = 10) =>
  get<TopArtistsResponse>(`/top/artists?time_range=${timeRange}&limit=${limit}`, token)
