from typing import Annotated

from fastapi import Depends

from app.clients.spotify_client import SpotifyClient
from app.config import Settings, get_settings
from app.services.auth_service import AuthService
from app.services.top_service import TopService

SettingsDep = Annotated[Settings, Depends(get_settings)]


def get_spotify_client(settings: SettingsDep) -> SpotifyClient:
    return SpotifyClient(settings)


SpotifyClientDep = Annotated[SpotifyClient, Depends(get_spotify_client)]


def get_auth_service(client: SpotifyClientDep, settings: SettingsDep) -> AuthService:
    return AuthService(client, settings)


def get_top_service(client: SpotifyClientDep) -> TopService:
    return TopService(client)


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]
TopServiceDep = Annotated[TopService, Depends(get_top_service)]
