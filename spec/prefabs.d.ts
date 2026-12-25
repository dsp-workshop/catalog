import type { ColliderData, LocalPose, PortPose, Vector2, Vector3 } from "./geometry.js";
import type { ItemId, PrefabItemId } from "./items.js";
import type { RecipeType } from "./recipes.js";

/** Alternate model geometry entry for multi-model buildings (such as Splitter models `38`, `39`, `40`). */
export interface AlternateModelSpec {
  /** Native `ModelProto.ID`. */
  readonly modelIndex: number;
  /** Conveyor port poses for this model variant (Unity Y-up, metres). */
  readonly portPoses: readonly PortPose[];
  /** Vertical stacking joint offset in metres. */
  readonly lapJoint: Vector3;
  /** Native culling height in metres. */
  readonly cullingHeight: number;
  /** Whether this model variant carries a primary single build collider. */
  readonly hasBuildCollider: boolean;
  /** Primary build collider descriptor for this model variant in metres. */
  readonly buildCollider: ColliderData;
  /** All native colliders (build and physics) in metres. */
  readonly colliders: readonly ColliderData[];
  /** Build-placement colliders in metres. */
  readonly buildColliders: readonly ColliderData[];
  /** Ground-support land check points in metres. */
  readonly landPoints: readonly Vector3[];
  /** Selection bounding box center offset for this model variant in metres. */
  readonly selectCenter: Vector3;
  /** Selection bounding box size for this model variant in metres. */
  readonly selectSize: Vector3;
}

/** Native `PrefabDesc` power-grid, generation, storage, and consumption fields (raw ticks/energy units). */
export interface PrefabPowerSpec {
  readonly isNode: boolean;
  readonly isGenerator: boolean;
  readonly isConsumer: boolean;
  readonly isCharger: boolean;
  readonly isAccumulator: boolean;
  readonly isExchanger: boolean;
  readonly photovoltaic: boolean;
  readonly windForcedPower: boolean;
  readonly gammaRayReceiver: boolean;
  readonly geothermal: boolean;
  /** Generated energy per tick (`1/60 s`) in joules (`0` if not a generator). */
  readonly genEnergyPerTick: number;
  /** Fuel heat consumed per tick in joules (`0` if fuel-free). */
  readonly useFuelPerTick: number;
  /** Accepted fuel type bitmask (`0` if none). */
  readonly fuelMask: number;
  /** Native `PrefabDesc.powerCatalystId` item ID when non-zero (`undefined` across all 61 ground prefabs in `0.10.35.29659`). */
  readonly catalystId?: ItemId;
  /** Output product item ID (for example Critical Photon on Ray Receiver), if any. */
  readonly productId?: ItemId;
  /** Energy required per unit of output product in joules (`0` if none). */
  readonly productHeat: number;
  /** Accumulator max charge energy per tick in joules. */
  readonly inputEnergyPerTick: number;
  /** Accumulator max discharge energy per tick in joules. */
  readonly outputEnergyPerTick: number;
  /** Accumulator maximum energy capacity in joules. */
  readonly maxAccumulatorEnergy: number;
  /** Energy exchanger transfer energy per tick in joules. */
  readonly exchangeEnergyPerTick: number;
  /** Empty accumulator item ID (on Energy Exchanger), if any. */
  readonly emptyId?: ItemId;
  /** Full accumulator item ID (on Energy Exchanger), if any. */
  readonly fullId?: ItemId;
  /** Energy exchanger internal buffer capacity in joules. */
  readonly maxExchangerEnergy: number;
  /** Power supply coverage radius in metres (`0` if not a power supplier). */
  readonly coverRadius: number;
  /** Transmission line connection distance in metres (`0` if not a power node). */
  readonly connectDistance: number;
  /** Local transmission terminal point in metres (Unity Y-up). */
  readonly point: Vector3;
  /** Nominal active energy consumption per tick in joules. */
  readonly workEnergyPerTick: number;
  /** Idle energy consumption per tick in joules. */
  readonly idleEnergyPerTick: number;
}

/** Native conveyor belt fields on `PrefabDesc`. */
export interface PrefabBeltSpec {
  /** Native belt speed (`1`, `2`, or `5` representing `6`, `12`, or `30` items/s). */
  readonly speed: number;
}

/** Native cargo sorter fields on `PrefabDesc`. */
export interface PrefabInserterSpec {
  /** Native inserter tier (`1..4`). */
  readonly grade: number;
  /** Native single-trip time per grid (`inserterSTT`), scaled by `10000`. */
  readonly stt: number;
  /** Native transfer delay in ticks. */
  readonly delay: number;
  /** Whether this sorter supports native cargo stacking. */
  readonly canStack: boolean;
  /** Base stack size per trip. */
  readonly stackSize: number;
}

/** Native assembler/smelter/chemical/refinery/collider fields on `PrefabDesc`. */
export interface PrefabAssemblerSpec {
  /** Native `ERecipeType` accepted by this facility. */
  readonly recipeType: RecipeType;
  /** Native production speed scaled by `10000` (`10000` = `1.0x`). */
  readonly speed: number;
}

/** Native matrix lab fields on `PrefabDesc`. */
export interface PrefabLabSpec {
  /** Matrix production speed scaled by `10000` (`10000` = `1.0x`). */
  readonly assembleSpeed: number;
  /** Hash research speed multiplier (`1` on both `MatrixLab` and `SelfEvolutionLab`; the 3× speedup of `SelfEvolutionLab` comes from `assembleSpeed`). */
  readonly researchSpeed: number;
}

/** Native fractionator fields on `PrefabDesc`. */
export interface PrefabFractionatorSpec {
  /** Maximum fluid input buffer count. */
  readonly fluidInputMax: number;
  /** Maximum product output buffer count. */
  readonly productOutputMax: number;
  /** Maximum fluid output buffer count. */
  readonly fluidOutputMax: number;
}

/** Native traffic monitor fields on `PrefabDesc`. */
export interface PrefabMonitorSpec {
  /** Target cargo byte threshold before triggering an alert. */
  readonly targetCargoBytes: number;
  /** Rolling sampling period in native game ticks (`60` ticks = `1` second). */
  readonly periodTickCount: number;
}

/** Native storage depot grid dimensions on `PrefabDesc`. */
export interface PrefabStorageSpec {
  /** Storage grid column count. */
  readonly col: number;
  /** Storage grid row count. */
  readonly row: number;
}

/** Native fluid storage tank capacity on `PrefabDesc`. */
export interface PrefabTankSpec {
  /** Maximum stored fluid count. */
  readonly fluidStorageCount: number;
}

/** Native logistics distributor fields on `PrefabDesc`. */
export interface PrefabDispenserSpec {
  /** Maximum assigned logistics courier bots. */
  readonly maxCourierCount: number;
  /** Maximum internal energy buffer in joules. */
  readonly maxEnergyAcc: number;
}

/** Native logistics station / advanced mining machine fields on `PrefabDesc`. */
export interface PrefabStationSpec {
  readonly isStellar: boolean;
  readonly isCollector: boolean;
  readonly isVeinCollector: boolean;
  /** Base per-slot item storage limit before tech bonuses. */
  readonly maxItemCount: number;
  /** Maximum distinct item slots. */
  readonly maxItemKinds: number;
  /** Maximum planetary logistics drones. */
  readonly maxDroneCount: number;
  /** Maximum interstellar logistics vessels. */
  readonly maxShipCount: number;
  /** Maximum internal energy buffer in joules. */
  readonly maxEnergyAcc: number;
  /** Local drone launch/landing anchor offset in metres (Unity Y-up). */
  readonly dronePos: Vector3;
  /** Local vessel launch/landing anchor offset in metres (Unity Y-up). */
  readonly shipPos: Vector3;
}

/** Native mining / pumping / oil extraction fields on `PrefabDesc`. */
export interface PrefabMinerSpec {
  /** Native `EMinerType` value (`1` = Water, `2` = Vein, `3` = Oil). */
  readonly type: number;
  /** Base extraction period scaled by `10000` (native integer). */
  readonly period: number;
  readonly isVeinMiner: boolean;
  readonly isOilMiner: boolean;
}

/** Native EM-Rail Ejector fields on `PrefabDesc`. */
export interface PrefabEjectorSpec {
  /** Charge duration per shot in native game ticks. */
  readonly chargeFrame: number;
  /** Cooldown duration between shots in native game ticks. */
  readonly coldFrame: number;
  /** Required projectile item ID. */
  readonly bulletId: ItemId;
}

/** Native Vertical Launching Silo fields on `PrefabDesc`. */
export interface PrefabSiloSpec {
  /** Charge duration per launch in native game ticks. */
  readonly chargeFrame: number;
  /** Cooldown duration between launches in native game ticks. */
  readonly coldFrame: number;
  /** Required rocket item ID. */
  readonly bulletId: ItemId;
}

/** Native combat turret fields on `PrefabDesc`. */
export interface PrefabTurretSpec {
  /** Native `ETurretType` enum value. */
  readonly type: number;
  /** Native `EAmmoType` enum value. */
  readonly ammoType: number;
  /** Native `VSLayerMask` bitmask of targetable altitude layers. */
  readonly vsCaps: number;
  /** Native rate-of-fire timing value scaled by `10000`. */
  readonly rof: number;
  /** Native round interval scaled by `10000`. */
  readonly roundInterval: number;
  /** Native muzzle interval scaled by `10000`. */
  readonly muzzleInterval: number;
  readonly muzzleCount: number;
  /** Minimum ground attack range in metres. */
  readonly minAttackRange: number;
  /** Maximum ground attack range in metres. */
  readonly maxAttackRange: number;
  /** Maximum space attack range in metres. */
  readonly spaceAttackRange: number;
  /** Maximum upward barrel pitch angle in degrees. */
  readonly pitchUpMax: number;
  /** Maximum downward barrel pitch angle in degrees. */
  readonly pitchDownMax: number;
  /** Turret damage multiplier. */
  readonly damageScale: number;
}

/** Native Signal Tower fields on `PrefabDesc`. */
export interface PrefabBeaconSpec {
  /** Ground defense signal coverage radius in metres. */
  readonly signalRadius: number;
  /** Space defense signal coverage range in metres. */
  readonly spaceSignalRange: number;
}

/** Native Planetary Shield Generator fields on `PrefabDesc`. */
export interface PrefabFieldGeneratorSpec {
  /** Shield energy buffer capacity in native energy units. */
  readonly energyCapacity: number;
  /** Base shield maintenance energy demand in native energy units per tick. */
  readonly energyRequire0: number;
  /** Full-load shield recharge energy demand in native energy units per tick. */
  readonly energyRequire1: number;
}

/** Native Battlefield Analysis Base fields on `PrefabDesc`. */
export interface PrefabBattleBaseSpec {
  /** Maximum internal energy buffer in joules. */
  readonly maxEnergyAcc: number;
  /** Loot pickup radius in metres. */
  readonly pickRange: number;
  /** Maximum deployed construction drones. */
  readonly constructionDroneCount: number;
  /** Construction drone operating radius in metres. */
  readonly constructionRange: number;
}

/** Native Holo Beacon (`MarkerDesc`) fields on `PrefabDesc`. */
export interface PrefabMarkerSpec {
  /** Default beacon projection height in metres. */
  readonly defaultHeight: number;
  /** Default beacon projection radius in metres. */
  readonly defaultRadius: number;
}

/**
 * Faithful native Dyson Sphere Program `PrefabDesc` record in Unity local coordinates (Y-up, metres).
 *
 * All geometry, collider, port, slot, energy, and tick fields preserve exact native game units.
 * Subsystem-specific objects are present only when that subsystem is enabled on the prefab.
 */
export interface PrefabDesc {
  /** Owning building item identifier. */
  readonly itemId: PrefabItemId;
  /** Primary native `ModelProto.ID`. */
  readonly modelIndex: number;
  /** Number of consecutive model indices belonging to this building (`3` for Splitter, `1` otherwise). */
  readonly modelCount: number;
  /** Model geometry descriptors for multi-model buildings, including the primary model entry (e.g., Splitter `[38, 39, 40]`; empty when single-model). */
  readonly alternateModels: readonly AlternateModelSpec[];

  /** Whether this prefab defines a primary single bounding-envelope build collider. */
  readonly hasBuildCollider: boolean;
  /** Single bounding-envelope build collider in metres. */
  readonly buildCollider: ColliderData;
  /** All native colliders (build-placement plus physics/selection colliders) in metres. */
  readonly colliders: readonly ColliderData[];
  /** Exact multi-part build-placement colliders in metres. */
  readonly buildColliders: readonly ColliderData[];
  /** Conveyor belt port poses in metres. */
  readonly portPoses: readonly PortPose[];
  /** Sorter connection slot poses in metres. */
  readonly slotPoses: readonly LocalPose[];
  /** Native `EAddonType` (`0` = None, `1` = Belt, `2` = Storage). */
  readonly addonType: number;
  /** Addon attachment poses in metres (belt-mounted addons including the 6 belt-fed combat turrets with `addonType: 1`, plus `LogisticsDistributor` with `addonType: 2`). */
  readonly addonAreaPoses: readonly LocalPose[];
  /** Addon collision-exemption poses in metres (belt and storage addons). */
  readonly addonAreaColPoses: readonly LocalPose[];
  /** Addon detection extents in metres (belt and storage addons). */
  readonly addonAreaSize: readonly Vector3[];
  /** Ground-support land check points in metres. */
  readonly landPoints: readonly Vector3[];
  /** Native vertical land offset in metres. */
  readonly landOffset: number;
  /** Whether optional placement over liquid terrain is allowed. */
  readonly allowBuildInWater: boolean;
  /** Required liquid/lava sampling points in metres (non-empty on Water Pump and Geothermal Power Station). */
  readonly waterPoints: readonly Vector3[];
  /** Accepted liquid identifiers (for example `[1000, 1116]` for Water/Sulfuric Acid, `[-1]` for Lava). */
  readonly waterTypes: readonly number[];
  /** Native blueprint bounding box footprint in metres (`x` = local X width, `y` = local Z depth). */
  readonly blueprintBoxSize: Vector2;
  /** Native culling height in metres. */
  readonly cullingHeight: number;

  /** Whether this building supports vertical multi-level stacking. */
  readonly multiLevel: boolean;
  /** Whether stacked upper layers allow ports or slots. */
  readonly multiLevelAllowPortsOrSlots: boolean;
  /** Whether stacked upper layers allow independent rotation. */
  readonly multiLevelAllowRotate: boolean;
  /** Local vertical stacking joint offset in metres. */
  readonly lapJoint: Vector3;
  /** Alternative base building item IDs onto which this building may stack. */
  readonly multiLevelAlternativeIds: readonly ItemId[];
  /** Per-alternative flags indicating whether yaw must transpose by 90 degrees when stacking. */
  readonly multiLevelAlternativeYawTransposes: readonly boolean[];

  /** Drag-build capabilities and spacing. */
  readonly dragBuild: boolean;
  readonly dragBuildByGrid: boolean;
  readonly dragBuildByRect: boolean;
  /** Default drag-build spacing in metres (`x` = local X width, `y` = local Z depth). */
  readonly dragBuildDist: Vector2;
  /** Drag-build grid spacing override in grid cells. */
  readonly dragBuildGridDistOverride: Vector2;
  /** Shift-snap grid interval in grid cells. */
  readonly shiftSnapGridInterval: number;

  /** Native selection box and sign icon placement in metres. */
  readonly selectCenter: Vector3;
  readonly selectSize: Vector3;
  readonly signHeight: number;
  readonly signSize: number;

  /** Simple subsystem type flags without additional numeric parameters. */
  readonly isSplitter: boolean;
  readonly isSprayCoater: boolean;
  readonly isPiler: boolean;

  /** Subsystem-specific native descriptors (present only when active on this prefab). */
  readonly power?: PrefabPowerSpec;
  readonly belt?: PrefabBeltSpec;
  readonly inserter?: PrefabInserterSpec;
  readonly assembler?: PrefabAssemblerSpec;
  readonly lab?: PrefabLabSpec;
  readonly fractionator?: PrefabFractionatorSpec;
  readonly monitor?: PrefabMonitorSpec;
  readonly storage?: PrefabStorageSpec;
  readonly tank?: PrefabTankSpec;
  readonly dispenser?: PrefabDispenserSpec;
  readonly station?: PrefabStationSpec;
  readonly miner?: PrefabMinerSpec;
  readonly ejector?: PrefabEjectorSpec;
  readonly silo?: PrefabSiloSpec;
  readonly turret?: PrefabTurretSpec;
  readonly beacon?: PrefabBeaconSpec;
  readonly fieldGenerator?: PrefabFieldGeneratorSpec;
  readonly battleBase?: PrefabBattleBaseSpec;
  readonly marker?: PrefabMarkerSpec;
}

/** Returns the native {@link PrefabDesc} for a known {@link PrefabItemId}. */
export declare function getPrefab(itemId: PrefabItemId): PrefabDesc;
/** Returns the native {@link PrefabDesc} for `itemId`, or `undefined` if none exists. */
export declare function getPrefab(itemId: number): PrefabDesc | undefined;

/**
 * Returns the owning primary {@link PrefabDesc} matching a primary or alternate `modelIndex`,
 * or `undefined` if unknown.
 *
 * For multi-model buildings (such as Splitter `38`/`39`/`40`), top-level `portPoses` and
 * `buildColliders` belong to the primary model; read variant-specific ports and colliders from
 * `prefab.alternateModels`. When multiple items share a `modelIndex` (such as `Accumulator` and
 * `AccumulatorFull` sharing model `46`), returns the entry with the lowest `itemId`.
 */
export declare function getPrefabByModelIndex(modelIndex: number): PrefabDesc | undefined;

/** Returns all 61 native {@link PrefabDesc} entries ordered by ascending `itemId`. */
export declare function getPrefabs(): readonly PrefabDesc[];
