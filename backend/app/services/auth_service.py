import secrets
from urllib.parse import urlencode

from app.clients.spotify_client import SpotifyClient
from app.config import Settings
from app.core.exceptions import InvalidState


class AuthService:
    def __init__(self, client: SpotifyClient, settings: Settings):
        self._client = client
        self._settings = settings

    def start_login(self) -> tuple[str, str]:
        """Return (state, spotify authorize url)."""
        state = secrets.token_urlsafe(32)
        return state, self._client.authorize_url(state)

    async def complete_login(
        self, code: str, state: str, expected_state: str | None
    ) -> str:
        """Validate state, exchange the code and return the frontend redirect URL."""
        if not expected_state or not secrets.compare_digest(state, expected_state):
            raise InvalidState()
        access_token = await self._client.exchange_code(code)
        return self.frontend_redirect({"access_token": access_token})

    def frontend_redirect(self, params: dict[str, str]) -> str:
        # Fragment, not query string: it never reaches a server or its logs.
        return f"{self._settings.frontend_url}#{urlencode(params)}"
