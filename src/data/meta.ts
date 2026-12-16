/**
 * Generated native game metadata and physical constants extracted from Dyson Sphere Program
 * (`GAME_VERSION = "0.10.35.29659"`).
 *
 * Invariants:
 * - Spatial constants (`GRID_METRES`, `LAYER_METRES`, `SURFACE_RADIUS`) are rounded with
 *   `Math.fround` to match Unity's single-precision `float` arithmetic on a `200.2 m` planet
 *   surface radius (1,000 equatorial grid cells, `4/3 m` vertical belt layer step).
 * - Structured constants (`TECH_CAPS`, `CARGO_TABLES`) are deeply frozen via `freezeDeep`;
 *   `CARGO_TABLES` arrays are densely indexed by proliferator points `0..10` in `0.001` units.
 */

import type { CargoTables, TechCaps } from "../contracts.js";
import { freezeDeep } from "../freeze.js";

export const GAME_VERSION = "0.10.35.29659" as const;

export const GRID_METRES: number = Math.fround(200.2 * ((2 * Math.PI) / 1000));
export const LAYER_METRES: number = Math.fround(4 / 3);
export const SURFACE_RADIUS: number = Math.fround(200.2);

export const TECH_CAPS: TechCaps = freezeDeep({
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

export const CARGO_TABLES: CargoTables = freezeDeep({
  incTable: [0, 125, 200, 225, 250, 275, 300, 325, 350, 375, 400],
  accTable: [0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500],
  powerTable: [0, 300, 700, 1100, 1500, 1900, 2300, 2700, 3100, 3500, 3900],
});
