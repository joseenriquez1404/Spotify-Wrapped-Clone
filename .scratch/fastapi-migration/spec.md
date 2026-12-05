# Migrate the backend to FastAPI

Status: ready-for-agent

## Problem Statement

The backend is a single Express file with 8 endpoints, four of them near-duplicates. The Listener's tokens live in global variables, so only one Listener can use the server and the tokens are lost on restart. The Access Token travels in the URL query string, the login has no `state` check, errors are all returned as plain-text 500s, and CORS is open to any origin. The owner prefers Python and wants a cleaner structure (controllers, services, models, DTOs) that more Listeners can use.

## Solution

Replace the Node backend with a FastAPI REST API organised in lightweight layers (routers, services, clients, DTO schemas). It exposes four endpoints, is stateless, returns trimmed DTOs, reports errors in a single JSON format and runs locally on port 3000. The old Node code is deleted. The frontend is updated in a later change. See ADRs 0001 to 0003.

## User Stories

1. As a Listener, I want to sign in with Spotify, so that the app can read my listening history.
2. As a Listener, I want the login to reject a forged or replayed callback, so that nobody can sign me into someone else's account.
3. As a Listener, I want my Access Token kept out of server logs and URLs sent to servers, so that my account stays safe.
4. As a Listener, I want to see my Top Tracks for the short term, so that I know what I have played most recently.
5. As a Listener, I want to see my Top Tracks for the medium and long term, so that I can compare across Time Ranges.
6. As a Listener, I want to see my Top Artists for each Time Range, so that I can see who I listen to most.
7. As a Listener, I want to choose how many items I get back, so that I can show a short or a long list.
8. As a Listener, I want each Track to include its artists, album image and Spotify link, so that I can see and open it.
9. As a Listener, I want each Artist to include its image and Spotify link, so that the page looks richer.
10. As a Listener, I want a clear error when my token is expired or invalid, so that I know I must sign in again.
11. As a Listener, I want a clear error when Spotify is down, so that I can tell it is not my fault.
12. As a Listener, I want an invalid Time Range or limit rejected with a clear message, so that I can fix my request.
13. As the developer, I want a single parametrised endpoint per resource instead of four copies, so that there is less code to maintain.
14. As the developer, I want the backend to hold no Listener state, so that many Listeners can share one deployment.
15. As the developer, I want the frontend URL and CORS origin read from configuration, so that I can move between local and hosted setups without code changes.
16. As the developer, I want Spotify credentials loaded from `.env` and documented in `.env.example`, so that setup is repeatable.
17. As the developer, I want controllers, services and Spotify access separated, so that each can change independently.
18. As the developer, I want all failures translated to HTTP in one place, so that routers stay free of error handling.
19. As the developer, I want only the fields the app needs in responses, so that clients are not coupled to Spotify's full payload.
20. As the developer, I want `main` left untouched and the work done on a branch with a PR, so that `main` stays production-ready.

## Implementation Decisions

- **Stack:** FastAPI on Python 3.12+, dependencies managed with `uv`, async HTTP with `httpx`, configuration with `pydantic-settings`. Run locally with `uv run fastapi dev` on port 3000 (configurable).
- **Layers:** routers (controllers) parse requests and delegate; services hold the logic; a Spotify client is the only module that talks to Spotify; schemas are the DTOs; a core module holds domain exceptions and the dependency that extracts the bearer token. A `models` layer is not created until there is a domain entity that needs one. There is no database (ADR 0002).
- **Endpoints:**
  - `GET /auth/login` redirects to Spotify with scope `user-top-read` and sets a short-lived `HttpOnly` `state` cookie.
  - `GET /auth/callback` validates `state`, exchanges the code for tokens and redirects to the frontend URL with the Access Token in the URL fragment.
  - `GET /top/tracks` and `GET /top/artists` take `time_range` (enum: short term, medium term, long term) and `limit` (1 to 50, default 10).
- **Statelessness:** the backend stores no tokens. The Access Token comes only from the `Authorization: Bearer` header; the `?access_token=` query parameter is no longer accepted. The unused client-credentials flow and global token variables are removed (ADR 0001).
- **Removed:** the `/weather` endpoint and the `WEATHER_API_KEY` setting.
- **DTOs:** every list response is `{ "items": [...] }`. Artist has id, name, image URL and Spotify URL. Track has id, name, artists (id and name), album image URL and Spotify URL. All other Spotify fields are dropped.
- **Errors:** responses use `{"detail": ...}`. Domain exceptions (unauthorized, upstream failure) are translated by one central handler: 401 when Spotify rejects the token, 502 when Spotify fails.
- **Configuration:** `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `REDIRECT_URI`, `FRONTEND_URL` (default `http://localhost:5500/frontend/home.html`) and an optional port. CORS is restricted to the origin of `FRONTEND_URL`. A `.env.example` documents these; `.env` stays out of git.
- **Delivery:** work on branch `fastapi-migration`, replace the contents of the backend folder and delete the Node code in the same branch, then open a PR. `main` is treated as production and is never changed directly (ADR 0003).

## Testing Decisions

- No automated tests are part of this spec; the owner does not want them for now. The result is checked by running the API locally and signing in with Spotify.
- Adding tests later is possible. The natural seam would be the HTTP API with Spotify mocked at the HTTP boundary, so tests exercise external behaviour and not internal structure.
- There is no prior art for tests in the codebase.

## Out of Scope

- `POST /auth/refresh` (issue 01).
- Any frontend change: login link, reading the token from the fragment, calling the new endpoints, removing weather, showing the new fields (issue 02).
- Deployment, a `Dockerfile` and hosting choice (issue 03).
- A database or any persistence.
- Automated tests.

## Further Notes

- The Spotify Developer Dashboard must keep `REDIRECT_URI` pointing at the local `/auth/callback` while developing locally.
- Until the frontend is updated, it will not work against the new backend: its login link, token handling and endpoint paths all change, and its weather call fails.
