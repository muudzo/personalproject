# Calm HUD Layout

Use this skill for top familiarity information, bottom action docks, sheets, and mobile-first composition.

## Goal

Keep discovery dominant while giving the newcomer enough orientation to act quickly.

## Layout rules

1. Map first: the canvas should receive most of the viewport.
2. Place a compact familiarity HUD above the map, not across it.
3. Show a neighborhood label and `New Corners Found` without fitness or speed metrics.
4. Keep the 5-anchor dock at the bottom with one category per large tap target.
5. Each anchor target should be at least 56 px high, preferably 72–80 px on phone widths.
6. Use labels as well as icons; do not rely on icon recognition alone.
7. Sheets should open from the bottom and preserve a close button and primary action.
8. Optional tip or voice actions must not block the default 1-tap pin drop.

## Five anchors

- Budget Groceries
- Quiet Study Spot
- Essential Service/Bike/Pharmacy
- Cozy/Safe Hangout
- Avoid / Confusing Spot

Do not add red warning treatment to the Avoid/Confusing category. Use warm gold or neutral slate instead.

## Copy rules

- Short and reassuring.
- “A new corner feels familiar.”
- “Saved — one less thing to wonder about.”
- “Exploring nearby” when no neighborhood is resolved.
- Never use “failed,” “missed,” “streak lost,” or “behind.”

## Mobile structure

- Safe-area-aware header.
- Status cards in a 2-column row.
- Flexible canvas height with no fixed viewport overflow.
- 5-column anchor dock on phone widths.
- On very narrow screens, label truncation is allowed; icons and touch targets remain clear.
