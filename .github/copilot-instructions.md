# CityAnchor Copilot Instructions

## Project frame

CityAnchor is a calm, privacy-first V1 research prototype for newcomers and exchange students learning a new city. It is designed to test whether gradual fog-of-war discovery and private survival anchors reduce disorientation and decision fatigue.

The prototype is in `cityanchor/`. The Misty Steps Android source remains a reference repository, not an implementation dependency for browser V1 work.

## Technology constraints

- Use vanilla HTML, CSS, and JavaScript only for browser V1 work.
- Do not introduce React, Next.js, a framework, account system, backend, cloud database, or build pipeline unless explicitly requested.
- Keep every prototype runnable by opening it through a local HTTP server.
- Prefer a single canvas map, semantic HTML, localStorage, and small self-contained modules.
- Preserve the existing site on port 4174. Do not start or alter the separate FieldSweep prototype accidentally.

## Visual and interaction guardrails

- Use warm cream, sage, teal, soft slate, and muted warm gold. Avoid alarm red and severe warning colors.
- No fitness framing: do not add steps, calories, pace, leaderboards, streak-loss timers, or competitive metrics.
- No punitive discovery cues. Missing areas should feel like “unexplored” rather than “failed.”
- Keep the map map-first on mobile. The familiarity HUD and controls must not obscure the discovery area.
- Use large tap targets, short copy, and obvious one-tap pin categories.
- Favor a friendly guide character, recognizable landmarks, and gentle feedback over dense dashboards.
- For fog, make the discovered/cleared map crisp and the unexplored mist subtle and legible. Do not let fog conceal markers or control surfaces.

## Data and privacy

- Store prototype state locally in browser storage.
- Do not collect raw coordinates for exported research data.
- Voice recordings and photos should remain optional, referenced locally, and clearly private.
- Settings exports should contain only aggregated metrics suitable for anonymized research.
- Never silently send data to a server or third-party analytics service.

## Misty Steps reuse

Reuse concepts selectively:

- `PointIndex` spatial clearing → discovered-city grid/corners.
- `MistPalette` → warm circadian calm colors.
- `Neighbourhoods` → neighborhood label.
- `PillContent` → compact familiarity summary.
- pin categories and postcard concepts → survival anchors and future keepsake cards.

Adapt the concepts to newcomer mental mapping. Do not import fitness labels or walkthrough language unchanged.

## Validation

- Run `node --check cityanchor/app.js` for JavaScript changes.
- Serve and verify `cityanchor/` over localhost before visual review.
- Audit mobile widths, desktop widths, touch targets, canvas sizing, and text contrast.
- Keep sequential Git commits for each distinct pass or bug fix.

## V1 Prototype Guardrails

- The browser implementation is a vanilla HTML, CSS, and JavaScript PWA only. Do not add React, build bundlers, external backends, accounts, or cloud services.
- Use the “Quiet Field Journal” visual frame: warm cream mornings, sage/teal cleared areas, and soft slate evening mist.
- Never add streaks, completion percentages, step counts, calories, red warning states, leaderboards, or competitive metrics.
- The main map view must fit a `390x844` mobile viewport without vertical scrolling or clipped bottom labels.
- Keep changes minimal and scoped to the active skill's target files.
- Preserve the existing `prototype/shared/city-familiarity.js` interface unless the user explicitly requests a change.
