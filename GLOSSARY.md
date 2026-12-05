# Spotify Wrapped Clone

A personal "Wrapped" page that shows a Listener's most played Spotify Tracks and Artists over different Time Ranges.

## Language

**Listener**:
The Spotify user who signs in and whose listening history is shown.
_Avoid_: User, customer, account

**Top Tracks**:
The Tracks a Listener has played the most within a Time Range, ranked.
_Avoid_: Top songs, most listened songs

**Top Artists**:
The Artists a Listener has played the most within a Time Range, ranked.
_Avoid_: Favorite artists, most listened artists

**Time Range**:
The window of listening history a ranking covers: short term (about 4 weeks), medium term (about 6 months) or long term (about a year).
_Avoid_: Period, term

**Track**:
A single Spotify song, with its name, Artists and album image.
_Avoid_: Song

**Artist**:
A Spotify performer, with a name and image.
_Avoid_: Singer, band

**Access Token**:
The short-lived credential that lets the app read a Listener's Spotify data. It is held by the frontend, not the backend.
_Avoid_: Session, login token

**Refresh Token**:
The long-lived credential used to obtain a new Access Token without the Listener signing in again.
_Avoid_: Renewal token
