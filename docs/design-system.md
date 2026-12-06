# Design system (Spotify-inspired)

Frontend styling follows a Spotify-like dark theme. The tokens live in `frontend/src/index.css` (`:root`); components come from shadcn/ui (`frontend/src/components/ui`).

## Principles
- Content-first darkness: near-black surfaces, album/artist art provides the color.
- Spotify Green (`#1ed760`) is functional only (primary CTA, active state). Never decorative, never a background.
- Pill buttons (`rounded-full`), circular controls (`50%`). Uppercase labels with wide letter-spacing.
- Compact typography (10px to 24px); bold (700) vs regular (400).
- Heavy shadows on elevated elements, no thin or raw gray borders.

## Palette
| Role | Value |
|------|-------|
| Background | `#121212` |
| Card / surface | `#181818` |
| Interactive surface | `#1f1f1f` |
| Elevated card | `#252525` |
| Text | `#ffffff` |
| Secondary text | `#b3b3b3` |
| Accent | `#1ed760` |
| Border | `#4d4d4d` (outline `#7c7c7c`) |
| Negative | `#f3727f` |
| Warning | `#ffa42b` |
| Info | `#539df5` |

## Shadows
- Card: `rgba(0,0,0,0.3) 0px 8px 8px`
- Dialog: `rgba(0,0,0,0.5) 0px 8px 24px`

## Radius
Badges 2px, inputs 4px, cards 6px to 8px, buttons and search pills 500px to 9999px, play buttons 50%.

## Typography
Spotify's fonts are proprietary, so the stack falls back to `Helvetica Neue, helvetica, arial` (plus CJK fallbacks). Buttons: 14px, 700, uppercase, letter-spacing about 0.1em.

## Breakpoints
Mobile under 576px, tablet 576 to 896px, desktop above 896px. Grids collapse from 2 columns to 1.
