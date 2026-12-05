from typing import Any

from app.clients.spotify_client import SpotifyClient
from app.schemas.top import (
    Artist,
    ArtistRef,
    TimeRange,
    TopArtistsResponse,
    TopTracksResponse,
    Track,
)


def _first_image(images: list[dict[str, Any]] | None) -> str | None:
    return images[0]["url"] if images else None


def _to_artist(raw: dict[str, Any]) -> Artist:
    return Artist(
        id=raw["id"],
        name=raw["name"],
        image_url=_first_image(raw.get("images")),
        spotify_url=raw.get("external_urls", {}).get("spotify"),
    )


def _to_track(raw: dict[str, Any]) -> Track:
    return Track(
        id=raw["id"],
        name=raw["name"],
        artists=[ArtistRef(id=a["id"], name=a["name"]) for a in raw.get("artists", [])],
        album_image_url=_first_image(raw.get("album", {}).get("images")),
        spotify_url=raw.get("external_urls", {}).get("spotify"),
    )


class TopService:
    def __init__(self, client: SpotifyClient):
        self._client = client

    async def top_tracks(
        self, access_token: str, time_range: TimeRange, limit: int
    ) -> TopTracksResponse:
        items = await self._client.get_top("tracks", access_token, time_range.value, limit)
        return TopTracksResponse(items=[_to_track(i) for i in items])

    async def top_artists(
        self, access_token: str, time_range: TimeRange, limit: int
    ) -> TopArtistsResponse:
        items = await self._client.get_top("artists", access_token, time_range.value, limit)
        return TopArtistsResponse(items=[_to_artist(i) for i in items])
