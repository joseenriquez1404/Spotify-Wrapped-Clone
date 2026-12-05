from typing import Annotated

from fastapi import APIRouter, Query

from app.core.dependencies import AccessToken
from app.core.providers import TopServiceDep
from app.schemas.top import TimeRange, TopArtistsResponse, TopTracksResponse

router = APIRouter(prefix="/top", tags=["top"])

TimeRangeParam = Annotated[TimeRange, Query()]
LimitParam = Annotated[int, Query(ge=1, le=50)]


@router.get("/tracks")
async def top_tracks(
    service: TopServiceDep,
    access_token: AccessToken,
    time_range: TimeRangeParam = TimeRange.SHORT_TERM,
    limit: LimitParam = 10,
) -> TopTracksResponse:
    return await service.top_tracks(access_token, time_range, limit)


@router.get("/artists")
async def top_artists(
    service: TopServiceDep,
    access_token: AccessToken,
    time_range: TimeRangeParam = TimeRange.SHORT_TERM,
    limit: LimitParam = 10,
) -> TopArtistsResponse:
    return await service.top_artists(access_token, time_range, limit)
