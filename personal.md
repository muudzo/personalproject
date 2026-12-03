# Misty Steps Remixes — V1 Research Prototypes

## Shared starting point

Both prototypes started from the open-source **Misty Steps** Android project (Kotlin, Jetpack Compose, shared KMP modules, SQLite, and GPLv3).

We reused the source as a research-design foundation rather than building a full production application:

- spatial clearing and fog-of-war concepts from the trail/fog system;
- point-grid and cleared-cell concepts from `PointIndex`, `ClearedCells`, and `TrailPoint`-style location records;
- pin placement and local pin storage concepts;
- neighborhood/city boundaries for showing familiar places;
- calm map presentation from `MistPalette` and the top map HUD;
- local-only JSON/CSV and image-card export ideas;
- small, auditable feature branches and sequential commits.

The Android source remains modular and platform-oriented. For V1 research, we also added a lightweight vanilla HTML/CSS/JavaScript PWA so assumptions can be tested quickly without React, a backend, accounts, or mobile infrastructure.

---

## FieldSweep Probe — inspection of land and infrastructure

**Branch:** `prototype/fieldsweep-v1`  
**Prototype goal:** test whether offline fog-of-war coverage plus 1-tap issue pins prevents missed inspection zones better than a manual checklist.

### What was implemented in V1

- a browser-only, offline-capable canvas map;
- local GeoJSON property zones through `prototype/property-zones.json`;
- walking and vehicle speed modes:
  - Walking: 15 km/h threshold;
  - Tractor/Quad/Motorbike: 35 km/h threshold;
- GPS coverage clearing with local browser storage;
- manual map-tap coverage marks for simulator/testing use;
- live zone coverage percentages;
- four glove-friendly 1-tap pin categories:
  - Fence/Gate;
  - Water/Irrigation;
  - Crop/Pest;
  - Livestock/Asset;
- optional photo reference and voice-memo recording;
- inspection cycle reset and archived coverage history;
- JSON and CSV export for cycle telemetry;
- downloadable PNG inspection summary card;
- PWA manifest and service-worker cache for local/offline use.

### Misty Steps concepts reused

- the trail recorder's clearing-radius behavior became a configurable inspection coverage radius;
- the fog mask became an amber/slate “uninspected land” layer;
- the point and pin stores inspired browser-local coverage and field-issue records;
- the property/stats boundary model inspired editable local GeoJSON paddock or block zones;
- the postcard image approach became an inspection summary card;
- the original app's small, local, privacy-oriented architecture informed the no-account PWA design.

### Research fields tested

- missed versus inspected area;
- zone coverage percentage;
- issue pin count and category;
- GPS drop count;
- session duration;
- vehicle/walking mode;
- cycle-to-cycle coverage change.

### Run locally

```bash
cd prototype
python3 -m http.server 4173
```

Open `http://localhost:4173`.

---

## CityAnchor Probe — newcomer and exchange-student navigation

**Branch:** `feature/newcomer-exchange-students`  
**Prototype goal:** test whether calm, gradual city fog clearing and private survival-anchor pins reduce disorientation and decision fatigue for people learning a new city.

### Step 1 implemented

- replaced fitness/distance emphasis with `City Familiarity` HUD copy;
- showed the current neighborhood name when one could be resolved;
- showed a gentle `New Corners Found` count based on occupied cleared spatial buckets;
- introduced a calm shared `CityFamiliarity` model;
- changed the circadian Mist palette to:
  - warm cream for morning;
  - sage/teal for cleared and midday areas;
  - soft slate for evening;
- reused the same familiarity concept in the vanilla PWA through `prototype/shared/city-familiarity.js`;
- kept no streak, loss, red-warning, step-count, calorie, pace, or leaderboard framing.

### Misty Steps concepts reused

- `PointIndex` spatial buckets became a “New Corners Found” count rather than a fitness distance signal;
- `Neighbourhoods` became the calm neighborhood label in the top HUD;
- `MistPalette` became the city's warm, circadian visual language;
- `PillContent` was adapted into the shared familiarity presentation instead of mist-area or distance copy;
- the cleared-ground overlay remains a learning-space metaphor instead of an exercise achievement;
- future pin, postcard, telemetry, and A/B work can remain attached to existing Misty Steps modules where appropriate.

### Planned but not yet implemented

- five newcomer survival-anchor pin categories;
- optional 1-line tip or 1-tap voice memo;
- privacy-masked 4:5 “My First Month in [City]” keepsake card;
- aggregated local SQLite city-learning telemetry;
- JSON/CSV anonymized research export;
- hidden Fog + Anchors versus Fog-Only A/B mode.

---

## Shared implementation principles

- **Prototype before platform:** validate behavior in the browser before investing in Android or React production code.
- **Privacy by default:** no accounts, cloud sync, raw-coordinate research export, or backend dependencies.
- **Local first:** browser local storage for V1 PWA work and SQLite-oriented design for the Android branch.
- **Small surfaces:** one-tap or near-one-tap actions for in-context field use.
- **Calm safety:** warm colors, no punitive warnings, no streak loss, and no performance pressure.
- **Sequential traceability:** baseline imports, feature branches, and separate implementation commits preserve review history.
- **Reusable components:** familiarity formatting and future shared models should work across both Android/shared KMP code and the vanilla PWA.

## Active branches

- `main`: original baseline/import state.
- `prototype/fieldsweep-v1`: vanilla FieldSweep PWA V1.
- `feature/newcomer-exchange-students`: CityAnchor Android/KMP plus browser-reuse work.
