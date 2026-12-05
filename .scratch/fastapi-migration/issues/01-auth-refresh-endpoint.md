# Add POST /auth/refresh

Status: open

Spotify Access Tokens expire after an hour and the Refresh Token is currently unused. Add `POST /auth/refresh` that takes a Refresh Token and returns a new Access Token. Stateless, per ADR 0001. Frontend integration is tracked in issue 02.
