# Canvas Fog Mask

Use this skill when fixing or refining the CityAnchor discovery canvas.

## Goal

Make the previously unexplored city feel calm and mysterious while keeping landmarks, roads, pins, and controls readable.

## Rules

1. Draw the full crisp base map first.
2. Add fog as a translucent slate/sage or warm-mist overlay second.
3. Remove fog only through explicit discovered grid cells or test map taps.
4. Never use a fully opaque mask that hides boundaries or landmarks.
5. Keep survival anchors and the guide character above or outside the fog mask.
6. Draw roads and labels in a stable contrast state, even when still fogged.
7. On clearing, use a soft feather rather than a hard circular erase when practical.
8. Preserve localStorage state and one canvas-rendered point for the user's current location.

## Canvas pass checklist

- Base map remains visible through the mist.
- Discovered areas remain crisp after redraw/resize.
- Fog does not cover the 48–52 px locate or settings controls.
- Pins remain visible at every supported zoom/viewport.
- Guide character is a DOM overlay or separately composited, never trapped by the mask.
- The map does not animate aggressively or imply failure.

## Implementation preference

- Use a single `<canvas>` for roads, landmarks, mist, clearing cells, and pins.
- Use `destination-out` only for the clearing shape; do not invert the whole scene.
- Rebuild on resize using normalized coordinates.
- Keep rendering functions small and testable with `node --check`.
