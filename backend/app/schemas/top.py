from enum import StrEnum

from pydantic import BaseModel


class TimeRange(StrEnum):
    SHORT_TERM = "short_term"
    MEDIUM_TERM = "medium_term"
    LONG_TERM = "long_term"


class ArtistRef(BaseModel):
    id: str
    name: str


class Artist(BaseModel):
    id: str
    name: str
    image_url: str | None = None
    spotify_url: str | None = None


class Track(BaseModel):
    id: str
    name: str
    artists: list[ArtistRef]
    album_image_url: str | None = None
    spotify_url: str | None = None


class TopArtistsResponse(BaseModel):
    items: list[Artist]


class TopTracksResponse(BaseModel):
    items: list[Track]
