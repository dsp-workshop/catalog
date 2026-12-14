/** Target Dyson Sphere Program game version covered by this catalog. */
export declare const GAME_VERSION: "0.10.35.29659";

/** Equatorial small-grid cell spacing in native Unity metres (`200.2 * 2π / 1000`, `float32`). */
export declare const GRID_METRES: number;

/** Vertical height layer spacing in native Unity metres (`4 / 3`, `float32`). */
export declare const LAYER_METRES: number;

/** Standard planet surface radius in native Unity metres (`200.2`, `float32`). */
export declare const SURFACE_RADIUS: number;

/** Terminal tech-unlocked caps in Dyson Sphere Program. */
export interface TechCaps {
  /** Maximum vertical stacking height for storage depots, tanks, and splitters (`8`). */
  readonly storageLevel: number;
  /** Maximum vertical stacking height for matrix labs (`15`). */
  readonly labLevel: number;
  /** Maximum logistics station belt output stack size (`4`). */
  readonly stationPilerLevel: number;
  /** Extra per-slot capacity unlocked for planetary logistics stations (`5000`). */
  readonly localStationExtraStorage: number;
  /** Extra per-slot capacity unlocked for interstellar logistics stations (`10000`). */
  readonly remoteStationExtraStorage: number;
  /** Whether interstellar logistics vessels unlock warp drive (`true`). */
  readonly logisticShipWarpDrive: boolean;
  /** Maximum warper stock in interstellar logistics stations when unlocked (`50`). */
  readonly warperMaxCount: number;
  /** Maximum pile sorter input stack count (`4`). */
  readonly inserterStackInput: number;
  /** Maximum pile sorter output stack count (`4`). */
  readonly inserterStackOutput: number;
  /** Whether pile sorters unlock bidirectional stacking (`true`). */
  readonly inserterBidirectional: boolean;
  /** Maximum build height in layers (`64`). */
  readonly buildMaxHeight: number;
}

/** Terminal tech caps for the target game version. */
export declare const TECH_CAPS: TechCaps;

/** Native proliferator lookup tables indexed by proliferator points (`0..10`), scaled in `0.001` units. */
export interface CargoTables {
  /** Extra-product bonus table (`Cargo.incTable`, in `1/1000`ths). */
  readonly incTable: readonly number[];
  /** Production speedup bonus table (`Cargo.accTable`, in `1/1000`ths). */
  readonly accTable: readonly number[];
  /** Power consumption increase table (`Cargo.powerTable`, in `1/1000`ths). */
  readonly powerTable: readonly number[];
}

/** Native proliferator lookup tables (`Cargo.incTable`, `accTable`, `powerTable`). */
export declare const CARGO_TABLES: CargoTables;
