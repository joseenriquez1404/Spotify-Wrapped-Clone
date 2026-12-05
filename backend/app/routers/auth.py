from typing import Annotated

from fastapi import APIRouter, Cookie, Query
from fastapi.responses import RedirectResponse

from app.core.providers import AuthServiceDep

router = APIRouter(prefix="/auth", tags=["auth"])

STATE_COOKIE = "oauth_state"


@router.get("/login")
def login(service: AuthServiceDep) -> RedirectResponse:
    state, url = service.start_login()
    response = RedirectResponse(url)
    response.set_cookie(
        STATE_COOKIE, state, max_age=600, httponly=True, samesite="lax"
    )
    return response


@router.get("/callback")
async def callback(
    service: AuthServiceDep,
    state: str,
    code: str | None = None,
    error: Annotated[str | None, Query()] = None,
    oauth_state: Annotated[str | None, Cookie()] = None,
) -> RedirectResponse:
    if error or not code:
        redirect = RedirectResponse(
            service.frontend_redirect({"error": error or "missing_code"})
        )
    else:
        redirect = RedirectResponse(
            await service.complete_login(code, state, oauth_state)
        )
    redirect.delete_cookie(STATE_COOKIE)
    return redirect
