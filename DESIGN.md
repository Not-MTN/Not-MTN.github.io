# Design System — Matin Kazemivand (`@Not-MTN`)

## 1. Visual Direction
**Obsidian Luxury Glassmorphism** — deep `#07070c` / `#0a0b12` ground layered with soft, non-blurred radial indigo (`#6366f1` / `#4f46e5`) and cyan (`#22d3ee` / `#06b6d4`) aurora fields, a morphing Three.js frosted-glass sculpture (with SVG/aurora fallback), and crisp translucent surfaces with hairline borders and directional top highlights.

## 2. Color Tokens
| Token | Value | Purpose |
| --- | --- | --- |
| `--bg-obsidian` | `#07070c` | Primary page canvas |
| `--bg-obsidian-deep` | `#0a0b12` | Secondary ambient depth |
| `--surface-glass` | `rgba(15, 17, 28, 0.62)` | Frosted glass cards (`blur(16px)`) |
| `--surface-glass-strong` | `rgba(17, 19, 32, 0.78)` | Nav pill & Spotlight modal (`blur(18px)`) |
| `--surface-subcard` | `rgba(255, 255, 255, 0.032)` | Nested cards & contact tiles |
| `--surface-fallback` | `rgba(14, 16, 26, 0.92)` | Low-tier & no-backdrop-filter fill |
| `--indigo` / `--indigo-deep` | `#6366f1` / `#4f46e5` | Primary accent & glow |
| `--cyan` / `--cyan-deep` | `#22d3ee` / `#06b6d4` | Secondary accent & focus ring |
| `--emerald` | `#34d399` | Live status indicator dot |
| `--border-hairline` | `rgba(255, 255, 255, 0.10)` | Card & pill 1px edge |
| `--border-hover` | `rgba(255, 255, 255, 0.20)` | Interactive hover edge |
| `--text-primary` | `#f4f5fb` | Headings & primary copy |
| `--text-secondary` | `rgba(226, 232, 248, 0.78)` | Body copy |
| `--text-muted` | `rgba(180, 190, 216, 0.56)` | Captions & micro-labels |

## 3. Typography & BiDi Rules
- **English Display:** `Instrument Sans` (weights `500–700`, tight `-0.025em` to `-0.035em` tracking, `text-wrap: balance`).
- **English Body / UI:** `Plus Jakarta Sans` (weights `400–700`, `max-width: 64ch` measure, `text-wrap: pretty`).
- **Persian (Farsi):** `Vazirmatn` variable font (`100..900`), `line-height: 1.82`, `letter-spacing: 0 !important;` everywhere in `[lang="fa"]` / `[dir="rtl"]` so cursive glyphs never break.
- **Mono Micro-Labels:** `JetBrains Mono` strictly for handles (`@Not-MTN`, `@Not_MTN`), shortcuts (`⌘K`), timestamps, and metadata (`font-variant-numeric: tabular-nums`).
- **BiDi Isolation:** All English project names, handles, emails, URLs, and tech terms inside Persian strings are wrapped in `<bdi dir="ltr" translate="no">...</bdi>`.

## 4. Motion, Performance & Device Tiers
- **Compositor-Only Transitions:** Animate `transform` and `opacity` (never `transition: all`, never large CSS `filter: blur()` orbs, never root CSS variables on mousemove).
- **Tactile Press:** Fast `:active` / `pointerdown` detent (`scale(0.97)` over `120ms ease-out`) + pointer-origin ripple (`transform` + `opacity`) + `@media (hover: hover) and (pointer: fine)` guard so touch devices never get sticky hover states.
- **Centralized Pointer Engine:** Single idle-pausing `requestAnimationFrame` controller updating hovered card `--mx`/`--my` + subtle tilt + magnetic pull + optional fine-pointer dot.
- **Device Tiers:**
  - `high`: Three.js DPR `<= 2`, `16–18px` glass blur, full pointer/tilt/ripple.
  - `medium`: Three.js DPR `<= 1.5`, reduced geometry segments, `10px` blur, tilt off.
  - `low` / no-WebGL / `prefers-reduced-motion`: Lightweight CSS aurora + subtle SVG `"M"` monogram centerpiece, opaque-obsidian card fills, zero continuous rAF loops.
