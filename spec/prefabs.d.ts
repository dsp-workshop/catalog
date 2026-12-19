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
  /** All native colliders (build and physics) in metres. */
  readonly colliders: readonly ColliderData[];
  /** Build-placement colliders in metres. */
  readonly buildColliders: readonly ColliderData[];
  /** Ground-support land check points in metres. */
  readonly landPoints: readonly Vector3[];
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
  readonly fluidInputMax: number;
  readonly productOutputMax: number;
  readonly fluidOutputMax: number;
}

/** Native traffic monitor fields on `PrefabDesc`. */
export interface PrefabMonitorSpec {
  readonly targetCargoBytes: number;
  readonly periodTickCount: number;
}

/** Native storage depot grid dimensions on `PrefabDesc`. */
export interface PrefabStorageSpec {
  readonly col: number;
  readonly row: number;
}

/** Native fluid storage tank capacity on `PrefabDesc`. */
export interface PrefabTankSpec {
  readonly fluidStorageCount: number;
}

/** Native logistics distributor fields on `PrefabDesc`. */
export interface PrefabDispenserSpec {
  readonly maxCourierCount: number;
  readonly maxEnergyAcc: number;
}

/** Native logistics station / advanced mining machine fields on `PrefabDesc`. */
export interface PrefabStationSpec {
  readonly isStellar: boolean;
  readonly isCollector: boolean;
  readonly isVeinCollector: boolean;
  readonly maxItemCount: number;
  readonly maxItemKinds: number;
  readonly maxDroneCount: number;
  readonly maxShipCount: number;
  readonly maxEnergyAcc: number;
  readonly dronePos: Vector3;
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
  readonly chargeFrame: number;
  readonly coldFrame: number;
  readonly bulletId: ItemId;
}

/** Native Vertical Launching Silo fields on `PrefabDesc`. */
export interface PrefabSiloSpec {
  readonly chargeFrame: number;
  readonly coldFrame: number;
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
  readonly minAttackRange: number;
  readonly maxAttackRange: number;
  readonly spaceAttackRange: number;
  readonly pitchUpMax: number;
  readonly pitchDownMax: number;
  readonly damageScale: number;
}

/** Native Signal Tower fields on `PrefabDesc`. */
export interface PrefabBeaconSpec {
  readonly signalRadius: number;
  readonly spaceSignalRange: number;
}

/** Native Planetary Shield Generator fields on `PrefabDesc`. */
export interface PrefabFieldGeneratorSpec {
  readonly energyCapacity: number;
  readonly energyRequire0: number;
  readonly energyRequire1: number;
}

/** Native Battlefield Analysis Base fields on `PrefabDesc`. */
export interface PrefabBattleBaseSpec {
  readonly maxEnergyAcc: number;
  readonly pickRange: number;
  readonly constructionDroneCount: number;
  readonly constructionRange: number;
}

/** Native Holo Beacon (`MarkerDesc`) fields on `PrefabDesc`. */
export interface PrefabMarkerSpec {
  readonly defaultHeight: number;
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

  /** Whether this prefab defines a build collider. */
  readonly hasBuildCollider: boolean;
  /** Primary build collider in metres. */
  readonly buildCollider: ColliderData;
  /** All native colliders (build and physics) in metres. */
  readonly colliders: readonly ColliderData[];
  /** All build-placement colliders in metres. */
  readonly buildColliders: readonly ColliderData[];
  /** Conveyor belt port poses in metres. */
  readonly portPoses: readonly PortPose[];
  /** Sorter connection slot poses in metres. */
  readonly slotPoses: readonly LocalPose[];
  /** Native `EAddonType` (`0` = None, `1` = Belt, `2` = Storage). */
  readonly addonType: number;
  /** Addon attachment poses in metres (covers belt addons `addonType: 1` and storage addons such as `LogisticsDistributor`, `addonType: 2`). */
  readonly addonAreaPoses: readonly LocalPose[];
  /** Addon collision-exemption poses in metres (belt and storage addons). */
  readonly addonAreaColPoses: readonly LocalPose[];
  /** Addon detection extents in metres (belt and storage addons). */
  readonly addonAreaSize: readonly Vector3[];
  /** Ground-support land check points in metres. */
  readonly landPoints: readonly Vector3[];
  /** Native vertical land offset in metres. */
  readonly landOffset: number;
  /** Whether placement over liquid terrain is allowed. */
  readonly allowBuildInWater: boolean;
  /** Liquid intake sampling points in metres (non-empty on Water Pump and Geothermal Power Station for lava placement checks). */
  readonly waterPoints: readonly Vector3[];
  /** Accepted liquid identifiers (for example `[1000, 1116]` for Water/Sulfuric Acid, `[-1]` for Lava). */
  readonly waterTypes: readonly number[];
  /** Native blueprint bounding box footprint. */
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
  readonly dragBuildDist: Vector2;
  readonly dragBuildGridDistOverride: Vector2;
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
