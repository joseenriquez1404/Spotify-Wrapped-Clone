from functools import lru_cache
from urllib.parse import urlparse

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    spotify_client_id: str
    spotify_client_secret: str
    redirect_uri: str
    frontend_url: str = "http://localhost:5500/frontend/home.html"

    @property
    def frontend_origin(self) -> str:
        parsed = urlparse(self.frontend_url)
        return f"{parsed.scheme}://{parsed.netloc}"


@lru_cache
def get_settings() -> Settings:
    return Settings()
