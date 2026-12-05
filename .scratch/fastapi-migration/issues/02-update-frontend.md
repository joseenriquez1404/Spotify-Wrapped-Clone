# Update frontend for the new backend

Status: open

Blocked by: the FastAPI migration PR

- `index.html`: link to `/auth/login` instead of `/login`.
- `home.html`: read the token from `location.hash` (not `location.search`) and send it as `Authorization: Bearer`.
- Replace the 4 `/{type}-{period}` calls with `/top/tracks` and `/top/artists?time_range=...`.
- Remove the weather block and the `/weather` call.
- Optionally show the new fields (images, Spotify links).
- Handle token expiry once issue 01 is done.
