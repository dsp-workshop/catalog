/**
 * Pure TypeScript data contracts for `@dspws/catalog`.
 *
 * Design decisions:
 * - Native fidelity: types mirror Dyson Sphere Program's own data structures and native units so
 *   downstream packages share one authoritative representation without lossy pre-conversion:
 *   - Spatial vectors, poses, and colliders (`Vector3`, `LocalPose`, `PortPose`, `ColliderData`)
 *     use native Unity local space (Y-up, metres, unit quaternions).
 *   - Recipe durations (`timeSpend`), power rates (`*EnergyPerTick`), and periodic counters use
 *     raw game ticks (60 ticks/second) and native game energy units.
 *   - Proliferator multipliers (`CargoTables`) use native `0.001` fixed-point units indexed by
 *     proliferator points `0..10`.
 * - Compile-time immutability: all fields and collections are `readonly` to match the runtime
 *   `freezeDeep` guarantee applied to every catalog table.
 * - Composable capability specs on `PrefabDesc`: machine-specific fields (`power`, `belt`,
 *   `inserter`, `assembler`, etc.) are factored into optional sub-interfaces present only when
 *   the building supports that subsystem.
 */

import type { ToneId } from "./data/appearance.js";
import type { ItemId, PrefabItemId } from "./data/items.js";
import type { RecipeId, RecipeType } from "./data/recipes.js";
import type { SignalIconId } from "./data/signal-icons.js";

/** Terminal tech-unlocked caps in Dyson Sphere Program. */
export interface TechCaps {
  readonly storageLevel: number;
  readonly labLevel: number;
  readonly stationPilerLevel: number;
  readonly localStationExtraStorage: number;
  readonly remoteStationExtraStorage: number;
  readonly logisticShipWarpDrive: boolean;
  readonly warperMaxCount: number;
  readonly inserterStackInput: number;
  readonly inserterStackOutput: number;
  readonly inserterBidirectional: boolean;
  readonly buildMaxHeight: number;
}

/** Native proliferator lookup tables indexed by proliferator points (`0..10`), scaled in `0.001` units. */
export interface CargoTables {
  readonly incTable: readonly number[];
  readonly accTable: readonly number[];
  readonly powerTable: readonly number[];
}

/** 2D vector in native game units (blueprint box size or drag-build spacing). */
export interface Vector2 {
  readonly x: number;
  readonly y: number;
}

/** 3D vector in native Unity local space (Y-up, metres). */
export interface Vector3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Unit quaternion in native Unity local space (Y-up). */
export interface Quaternion {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

/** Native DSP `ColliderData` descriptor in local Unity space (Y-up, metres). */
export interface ColliderData {
  readonly idType: number;
  readonly pos: Vector3;
  readonly ext: Vector3;
  readonly radius: number;
  readonly q: Quaternion;
  readonly link: number;
}

/** Local-space 3D pose in native Unity coordinates (Y-up, metres). */
export interface LocalPose {
  readonly position: Vector3;
  readonly rotation: Quaternion;
}

/** Local-space conveyor port pose in native Unity coordinates (Y-up, metres). */
export interface PortPose extends LocalPose {
  readonly forward: Vector3;
}

/** Bilingual localized display strings. */
export interface LocalizedText {
  readonly zh: string;
  readonly en: string;
  readonly key: string;
}

/** Native UI icon sprite descriptor. */
export interface IconDescriptor {
  readonly reference: string;
  readonly resourcesPath: string | null;
  readonly spriteName: string;
  readonly width: number;
  readonly height: number;
  readonly textureWidth: number;
  readonly textureHeight: number;
}

/** Native Dyson Sphere Program `ItemProto` metadata entry. */
export interface ItemProto {
  readonly id: ItemId;
  readonly symbol: string;
  readonly name: LocalizedText;
  readonly itemType: number;
  readonly stackSize: number;
  readonly canBuild: boolean;
  readonly isFluid: boolean;
  readonly fuelType: number;
  readonly heatValue: number;
  readonly ammoType: number;
  readonly craftableByHand: boolean;
  readonly hasMainCraft: boolean;
  readonly propertyCodes: readonly number[];
  readonly upgrades: readonly ItemId[];
  readonly modelIndex: number;
  readonly modelCount: number;
  readonly gridIndex: number;
  readonly buildIndex: number;
  readonly buildMode: number;
  readonly icon: IconDescriptor;
}

/** Alternate model geometry entry for multi-model buildings (such as Splitter models `38`, `39`, `40`). */
export interface AlternateModelSpec {
  readonly modelIndex: number;
  readonly portPoses: readonly PortPose[];
  readonly lapJoint: Vector3;
  readonly cullingHeight: number;
  readonly colliders: readonly ColliderData[];
  readonly buildColliders: readonly ColliderData[];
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
  readonly genEnergyPerTick: number;
  readonly useFuelPerTick: number;
  readonly fuelMask: number;
  readonly catalystId?: ItemId;
  readonly productId?: ItemId;
  readonly productHeat: number;
  readonly inputEnergyPerTick: number;
  readonly outputEnergyPerTick: number;
  readonly maxAccumulatorEnergy: number;
  readonly exchangeEnergyPerTick: number;
  readonly emptyId?: ItemId;
  readonly fullId?: ItemId;
  readonly maxExchangerEnergy: number;
  readonly coverRadius: number;
  readonly connectDistance: number;
  readonly point: Vector3;
  readonly workEnergyPerTick: number;
  readonly idleEnergyPerTick: number;
}

/** Native conveyor belt fields on `PrefabDesc`. */
export interface PrefabBeltSpec {
  readonly speed: number;
}

/** Native cargo sorter fields on `PrefabDesc`. */
export interface PrefabInserterSpec {
  readonly grade: number;
  readonly stt: number;
  readonly delay: number;
  readonly canStack: boolean;
  readonly stackSize: number;
}

/** Native assembler/smelter/chemical/refinery/collider fields on `PrefabDesc`. */
export interface PrefabAssemblerSpec {
  readonly recipeType: RecipeType;
  readonly speed: number;
}

/** Native matrix lab fields on `PrefabDesc`. */
export interface PrefabLabSpec {
  readonly assembleSpeed: number;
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
  readonly type: number;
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
  readonly type: number;
  readonly ammoType: number;
  readonly vsCaps: number;
  readonly rof: number;
  readonly roundInterval: number;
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

/** Faithful native Dyson Sphere Program `PrefabDesc` record in Unity local coordinates (Y-up, metres). */
export interface PrefabDesc {
  readonly itemId: PrefabItemId;
  readonly modelIndex: number;
  readonly modelCount: number;
  readonly alternateModels: readonly AlternateModelSpec[];
  readonly hasBuildCollider: boolean;
  readonly buildCollider: ColliderData;
  readonly colliders: readonly ColliderData[];
  readonly buildColliders: readonly ColliderData[];
  readonly portPoses: readonly PortPose[];
  readonly slotPoses: readonly LocalPose[];
  readonly addonType: number;
  readonly addonAreaPoses: readonly LocalPose[];
  readonly addonAreaColPoses: readonly LocalPose[];
  readonly addonAreaSize: readonly Vector3[];
  readonly landPoints: readonly Vector3[];
  readonly landOffset: number;
  readonly allowBuildInWater: boolean;
  readonly waterPoints: readonly Vector3[];
  readonly waterTypes: readonly number[];
  readonly blueprintBoxSize: Vector2;
  readonly cullingHeight: number;
  readonly multiLevel: boolean;
  readonly multiLevelAllowPortsOrSlots: boolean;
  readonly multiLevelAllowRotate: boolean;
  readonly lapJoint: Vector3;
  readonly multiLevelAlternativeIds: readonly ItemId[];
  readonly multiLevelAlternativeYawTransposes: readonly boolean[];
  readonly dragBuild: boolean;
  readonly dragBuildByGrid: boolean;
  readonly dragBuildByRect: boolean;
  readonly dragBuildDist: Vector2;
  readonly dragBuildGridDistOverride: Vector2;
  readonly shiftSnapGridInterval: number;
  readonly selectCenter: Vector3;
  readonly selectSize: Vector3;
  readonly signHeight: number;
  readonly signSize: number;
  readonly isSplitter: boolean;
  readonly isSprayCoater: boolean;
  readonly isPiler: boolean;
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

/** Native Dyson Sphere Program `RecipeProto` metadata entry (raw game ticks at 60 ticks/s). */
export interface RecipeProto {
  readonly id: RecipeId;
  readonly symbol: string;
  readonly name: LocalizedText;
  readonly type: RecipeType;
  readonly gridIndex: number;
  readonly items: readonly ItemId[];
  readonly itemCounts: readonly number[];
  readonly results: readonly ItemId[];
  readonly resultCounts: readonly number[];
  readonly timeSpend: number;
  readonly productive: boolean;
  readonly explicitRecipe: boolean;
  readonly handcraft: boolean;
  readonly iconItemId: ItemId | undefined;
  readonly panelItemId: ItemId | undefined;
  readonly icon: IconDescriptor;
}

/** Native category of a {@link SignalIconId}. */
export type SignalIconCategory = "Signal" | "Item" | "Vein" | "Recipe" | "Tech";

/** Native signal icon metadata entry. */
export interface SignalIconProto {
  readonly id: SignalIconId;
  readonly symbol: string;
  readonly category: SignalIconCategory;
  readonly protoId: number;
}

/** Native speaker tone metadata entry. */
export interface ToneProto {
  readonly id: ToneId;
  readonly symbol: string;
  readonly englishName: string;
  readonly midiName: string;
  readonly instrument: boolean;
  readonly pitchRange: readonly [number, number];
}

/** Single hotkey slot inside a native build-bar category. */
export interface BuildCategorySlot {
  readonly slot: number;
  readonly itemId: ItemId;
}

/** Native build-bar category descriptor (tabs `1..9`). */
export interface BuildCategory {
  readonly id: number;
  readonly order: number;
  readonly name: LocalizedText;
  readonly icon: IconDescriptor;
  readonly slots: readonly BuildCategorySlot[];
}
