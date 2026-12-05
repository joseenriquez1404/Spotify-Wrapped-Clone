class DomainError(Exception):
    """Base class for errors translated to HTTP by the central handler."""

    status_code = 500
    detail = "Internal error"

    def __init__(self, detail: str | None = None):
        if detail:
            self.detail = detail
        super().__init__(self.detail)


class Unauthorized(DomainError):
    status_code = 401
    detail = "Missing or invalid access token"


class InvalidState(DomainError):
    status_code = 400
    detail = "Invalid login state"


class UpstreamError(DomainError):
    status_code = 502
    detail = "Spotify request failed"
