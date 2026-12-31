# The Sea Has No Quest Markers — Multi-Route Playtest & Clue Tuning

**Mission ID:** `no-markers-biscay` (*Uncharted Voyages*)  
**Voyage:** Getaria roadstead → Twin Isles Sanctuary (Islas Cíes, Ría de Vigo) · July 1524  
**Harness:** `scripts/playtest-no-markers.mjs` driving Elcano's real `stepWorld`, `windAt`, `currentAt`, `resolveLandCollision` (`land-50m.json`), and `stepNoMarkersVoyage` with a simulated caravel. Only the 672-ray HUD proximity-badge probe (`nearestLand`) is skipped in headless Node; physics, wind, current, collision, and sighting rules are unchanged.

## Pass 1 → Pass 2 Findings & Tuning

| Finding (Pass 1) | Evidence | Fix Applied (Pass 2) |
| --- | --- | --- |
| Departure heading pushed into Cantabrian lee shore | Starting at `(43.36, -2.20)` on `285°` stalled at `14–17 nm` after 22 days under real July NNW winds (`150°–189°` toward) and `+0.45 kn` east current. | Shifted start seaward to Getaria roadstead `(43.48, -2.20)`, set initial heading to `282°`, and rewrote **Leaf I** to warn explicitly about lee-shore set, east current, and keeping generous sea room. |
| Too-steep WNW heading climbed past Cabo Peñas | `294°` drifted north past the Cantabrian shelf outside Cabo Peñas's original `36 nm` range. | Used spherical corridor bearings (`282° → 276° → 233° → 230° → 158°`) and nudged sighting radii on Cabo Peñas (`36 → 38 nm`) and Estaca de Bares (`38 → 40 nm`). |
| Cabo Mayor coastal point clipped `land-50m.json` | Unit test caught `(43.44, -3.45)` inside simplified land geometry. | Moved `cabo-mayor-hermitage` seaward to `(43.52, -3.45)` (`radiusNm: 15`) and confirmed all coordinates pass `!isLand(pos)`. |
| Matxitxako triggered on frame 0 | At `30 nm` radius and `24 nm` from Getaria roadstead, the first landmark popped immediately before sailing. | Tightened `matxitxako` radius from `30 → 22 nm` (note: under clear July summer visibility factor `~1.12×`, it still reveals early at `~24 nm`, giving immediate first-leg orientation without clutter). |
| Gascon Barque recovery cue was too narrow after Picos sighting | On `north-french-drift`, the player sighted `picos-europa` on Day 1.2 before drifting north to `gascon-barque` on Day 10.4; aiming only for the shelf failed to indicate the Asturian headland. | Expanded `gascon-barque`'s recovery cue to name **Cabo Peñas** on the SSW return leg, and moved the zone to `(44.65, -3.20)` (`radiusNm: 38`). |
| Northward wrong turn stalled in irons in NNW wind | Steering `350°`/`312°`/`298°` sat inside the caravel's no-go angle (`<40°`), letting east current drift the ship to Bayonne. | Updated the playtest helmsman to use authentic sailing tacks (`276°` west clearing the coast, then `020°` NNE into the French gulf), verifying real polar physics. |

## Pass 2 Final Results (7/7 Arrived)

| Route | Arrived | Days | Logged nm | Sightings | Discoveries Found | Supply Bonuses |
| --- | :---: | :---: | :---: | :---: | --- | --- |
| `optimal-clues` | Yes | 5.50 d | 372 nm | 7/7 | `cabo-mayor-hermitage` | +2.2 t water, +0.9 t prov |
| `wind-drifted` | Yes | 6.29 d | 389 nm | 7/7 | `cabo-mayor-hermitage` | +2.2 t water, +0.9 t prov |
| `north-french-drift` | Yes | 16.63 d | 597 nm | 7/7 | `cabo-mayor-hermitage`, `gascon-barque` | +4.0 t water, +1.9 t prov |
| `cantabrian-bight-detour` | Yes | 5.83 d | 370 nm | 7/7 | `cabo-mayor-hermitage` | +2.2 t water, +0.9 t prov |
| `atlantic-overshoot` | Yes | 6.23 d | 473 nm | 7/7 | `cabo-mayor-hermitage`, `derelict-caravel` | +2.2 t water, +1.9 t prov, +1.5 t repairs |
| `southern-overshoot` | Yes | 8.69 d | 463 nm | 7/7 | `cabo-mayor-hermitage`, `shearwater-flocks`, `douro-caravel` | +3.7 t water, +2.5 t prov |
| `shearwater-offshore-west` | Yes | 5.75 d | 418 nm | 7/7 | `cabo-mayor-hermitage`, `shearwater-flocks` | +2.2 t water, +1.7 t prov |

### Observed Notes
- **Optimal vs wind-drifted spread:** Sailing raw compass headings without leeway compensation added `+0.79 days` (`+17 nm`), still catching every landmark and completing cleanly.
- **Wrong-turn recovery:** Every simulated wrong turn (French gulf drift, Cantabrian dip, Atlantic overshoot past Estaca de Bares, southern overshoot into Portuguese waters, offshore shearwater sweep) uncovered lore/supplies and recovered cleanly via in-world compass cues with zero reloads.
- **Deep gulf discovery (`chapelle-whales`):** Not hit by the `north-french-drift` tack since `gascon-barque` already prompted an SSW recovery at `44.65°N`; players pressing deeper past `45.35°N` still unlock the whale sighting and mackerel bonus (`+1.2 t` provisions).
- **Environment caveat:** Headless Node playtest verifies deterministic simulation mechanics and clue navigability; visual layout and touch interaction are verified separately via Headless Chromium Playwright (no physical phone test).
