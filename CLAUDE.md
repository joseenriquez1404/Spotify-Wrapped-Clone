## Git workflow

Never modify `main`. Every change, however small (code, docs, config), is made on its own branch created from an up-to-date `main` and merged through a pull request. Do not commit or push to `main` directly.

## Agent skills

### Issue tracker

Issues and specs are GitHub issues (`gh` CLI) in `joseenriquez1404/Spotify-Wrapped-Clone`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
