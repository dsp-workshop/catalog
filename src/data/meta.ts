/**
 * Auto-generated from Dyson Sphere Program static game data — do not edit by hand.
 *
 * Native game metadata and physical constants (`GAME_VERSION = "0.10.35.29659"`).
 *
 * Invariants:
 * - `/*#__PURE__*\/` annotations on `freezeDeep` calls (paired with `"sideEffects": false`)
 *   are required so bundlers can tree-shake unused tables.
 * - Exported public symbols and types must mirror `spec/meta.d.ts` (`pnpm check:spec`).
 * - Spatial constants (`GRID_METRES`, `LAYER_METRES`, `SURFACE_RADIUS`) are rounded with
 *   `Math.fround` to match Unity's single-precision `float` arithmetic on a `200.2 m` planet
 *   surface radius (1,000 equatorial grid cells, `4/3 m` vertical belt layer step).
 * - `TECH_CAPS` reflects terminal endgame max-tech progression caps (`buildMaxHeight: 64`).
 * - `CARGO_TABLES` arrays are densely indexed by proliferator points `0..10` in `0.001` units.
 */

import type { CargoTables, TechCaps } from "../contracts.js";
import { freezeDeep } from "../freeze.js";

/** Target Dyson Sphere Program game version covered by this catalog. */
export const GAME_VERSION = "0.10.35.29659" as const;

/** Equatorial small-grid cell spacing in native Unity metres (`200.2 * 2π / 1000`, `float32`). */
export const GRID_METRES: number = Math.fround(200.2 * ((2 * Math.PI) / 1000));
/** Vertical height layer spacing in native Unity metres (`4 / 3`, `float32`). */
export const LAYER_METRES: number = Math.fround(4 / 3);
/** Standard planet surface radius in native Unity metres (`200.2`, `float32`). */
export const SURFACE_RADIUS: number = Math.fround(200.2);

/** Terminal tech caps for the target game version. */
export const TECH_CAPS: TechCaps = /*#__PURE__*/ freezeDeep({
  storageLevel: 8,
  labLevel: 15,
  stationPilerLevel: 4,
  localStationExtraStorage: 5000,
  remoteStationExtraStorage: 10000,
  logisticShipWarpDrive: true,
  warperMaxCount: 50,
  inserterStackInput: 4,
  inserterStackOutput: 4,
  inserterBidirectional: true,
  buildMaxHeight: 64,
});

/** Native proliferator lookup tables (`Cargo.incTable`, `accTable`, `powerTable`). */
export const CARGO_TABLES: CargoTables = /*#__PURE__*/ freezeDeep({
  incTable: [0, 125, 200, 225, 250, 275, 300, 325, 350, 375, 400],
  accTable: [0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500],
  powerTable: [0, 300, 700, 1100, 1500, 1900, 2300, 2700, 3100, 3500, 3900],
});
