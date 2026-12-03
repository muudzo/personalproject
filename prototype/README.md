# FieldSweep Probe V1

A zero-build, offline-first research prototype for validating whether a fog-of-war coverage map plus 1-tap field pins reduces missed inspection zones.

## Run locally

From this repository:

```bash
cd prototype
python3 -m http.server 4173
```

Open `http://localhost:4173` on a phone or desktop browser. Geolocation works best on HTTPS or localhost.

## Research mechanics

- **Coverage:** GPS fixes clear a configurable 25 m walking radius or 35 m vehicle radius.
- **Vehicle gate:** walking mode ignores speeds above 15 km/h; vehicle mode ignores speeds above 35 km/h.
- **Cycles:** settings can archive a cycle's coverage and reset the fog locally.
- **Zones:** edit `property-zones.json` using GeoJSON Feature polygons.
- **Pins:** Fence/Gate, Water/Irrigation, Crop/Pest, and Livestock/Asset drop in one tap. Photo and audio references are optional.
- **Exports:** download cycle JSON or CSV, or a single PNG inspection summary card.
- **Storage:** browser localStorage only. No account, backend, or mobile data dependency.

## Recommended test script

1. Open a property zone and enable location.
2. Walk or simulate the device along a paddock boundary.
3. Mark one issue with each pin category.
4. Record the live zone percentage and missed amber/slate areas.
5. Start a new cycle and export JSON/CSV.
