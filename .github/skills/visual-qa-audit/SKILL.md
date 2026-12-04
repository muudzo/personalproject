# Visual QA Audit

Use this skill before visual review or after CSS/canvas changes in `cityanchor/`.

## Audit sequence

1. Serve the prototype over localhost.
2. Verify the CityAnchor page title, not the FieldSweep page title.
3. Inspect at 320, 375, 390, 430, 768, and 1280 px widths.
4. Confirm the page is fully usable in portrait and desktop views.
5. Check touch targets, canvas size, text contrast, and sheet fit.
6. Confirm no content is obscured by status bars or browser chrome.

## Canvas checks

- The base map has a recognizable road/landmark structure.
- Cleared areas are crisp while unexplored areas remain softly legible.
- Pins do not disappear under fog.
- A tap reliably clears or marks a normalized grid cell.
- Resize does not stretch or hide pins/guide assets.
- Device pixel ratio is limited to keep rendering cost low.

## Character and sprite checks

- Guide art is no more than approximately 72 px wide in the mobile bubble.
- Character remains readable on warm cream or map backgrounds.
- Character copy fits on 320 px screens.
- Sprite aspect ratio is preserved.
- No frame, edge, or file artifact is visible.

## Contrast checks

- Primary text on cream: clear dark slate or ink.
- HUD text on translucent slate: warm cream or pale sage.
- Pin symbols: high contrast against category circles.
- Avoid category: neutral gold/slate, never red/alarm treatment.
- Map labels remain legible before and after clearing.

## Interaction checks

- Settings and close buttons respond.
- Five anchor buttons open the correct category title.
- Optional tip can be entered without blocking drop.
- Local state persists after refresh.
- JSON/CSV exports contain no raw coordinate fields.
- Reset is explicit and reversible only through normal localStorage behavior.

## Deliverable

Report:

- viewport results;
- exact changed files;
- one remaining risk;
- screenshot or browser verification status;
- whether `node --check cityanchor/app.js` passed.
