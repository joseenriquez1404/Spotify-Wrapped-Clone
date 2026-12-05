export type TimeRange = 'short_term' | 'medium_term' | 'long_term'

export interface ArtistRef {
  id: string
  name: string
}

export interface Artist {
  id: string
  name: string
  image_url: string | null
  spotify_url: string | null
}

export interface Track {
  id: string
  name: string
  artists: ArtistRef[]
  album_image_url: string | null
  spotify_url: string | null
}

export interface TopArtistsResponse {
  items: Artist[]
}

export interface TopTracksResponse {
  items: Track[]
}
