import base64
from typing import Any, Literal
from urllib.parse import urlencode

import httpx

from app.config import Settings
from app.core.exceptions import Unauthorized, UpstreamError

AUTHORIZE_URL = "https://accounts.spotify.com/authorize"
TOKEN_URL = "https://accounts.spotify.com/api/token"
API_URL = "https://api.spotify.com/v1"
SCOPE = "user-top-read"


class SpotifyClient:
    """The only module that talks to Spotify."""

    def __init__(self, settings: Settings):
        self._settings = settings

    def authorize_url(self, state: str) -> str:
        query = urlencode(
            {
                "response_type": "code",
                "client_id": self._settings.spotify_client_id,
                "scope": SCOPE,
                "redirect_uri": self._settings.redirect_uri,
                "state": state,
            }
        )
        return f"{AUTHORIZE_URL}?{query}"

    async def exchange_code(self, code: str) -> str:
        credentials = base64.b64encode(
            f"{self._settings.spotify_client_id}:{self._settings.spotify_client_secret}".encode()
        ).decode()
        response = await self._request(
            "POST",
            TOKEN_URL,
            data={
                "code": code,
                "redirect_uri": self._settings.redirect_uri,
                "grant_type": "authorization_code",
            },
            headers={"Authorization": f"Basic {credentials}"},
            rejected_as_unauthorized={400, 401},
        )
        return response["access_token"]

    async def get_top(
        self,
        kind: Literal["tracks", "artists"],
        access_token: str,
        time_range: str,
        limit: int,
    ) -> list[dict[str, Any]]:
        response = await self._request(
            "GET",
            f"{API_URL}/me/top/{kind}",
            params={"time_range": time_range, "limit": limit},
            headers={"Authorization": f"Bearer {access_token}"},
            rejected_as_unauthorized={401, 403},
        )
        return response.get("items", [])

    async def _request(
        self,
        method: str,
        url: str,
        rejected_as_unauthorized: set[int],
        **kwargs: Any,
    ) -> dict[str, Any]:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                response = await client.request(method, url, **kwargs)
        except httpx.HTTPError as exc:
            raise UpstreamError() from exc

        if response.status_code in rejected_as_unauthorized:
            raise Unauthorized()
        if response.status_code >= 400:
            raise UpstreamError()
        return response.json()
