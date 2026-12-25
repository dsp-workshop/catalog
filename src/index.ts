/**
 * Public facade and O(1) lookup layer for `@dspws/catalog`.
 *
 * Design decisions:
 * - Native game data only: exposes raw Dyson Sphere Program static tables (items, prefabs,
 *   recipes, signal icons, tones, palettes, build menu, and game constants) with zero runtime
 *   dependencies and no derived gameplay or UI calculations.
 * - Exported symbols and types are bidirectionally verified against `spec/index.d.ts`
 *   (`pnpm check:spec`).
 * - Strict runtime immutability: static data tables are deeply frozen at module load
 *   (`freezeDeep` / `Object.freeze`), while internal secondary lookup maps are lazily built on
 *   first query (with frozen `RecipeType` bucket arrays) so bundlers can tree-shake unused
 *   tables while keeping returned references immutable.
 * - Deterministic ordering: `ALL_*` tables are derived via `Object.values(...)` from positive
 *   integer-keyed records (guaranteed ascending numeric ID order by ECMAScript array-index
 *   property enumeration); `BUILD_CATEGORIES` is generated ordered by `BuildCategory.order`.
 *   Secondary indices inherit this deterministic order (e.g. lowest-`itemId` tie-breaking in
 *   `getPrefabByModelIndex`).
 * - O(1) queries with typed overloads: primary lookups index directly into frozen ID-keyed
 *   records (known union ID -> non-nullable; arbitrary `number` -> `T | undefined` for untrusted
 *   or modded blueprint IDs). Secondary indices (`prefabByModelIndex`, `recipesByType`,
 *   `categoryById`) are lazily built once on first query.
 */

import type {
  BuildCategory,
  ItemProto,
  PrefabDesc,
  RecipeProto,
  SignalIconProto,
  ToneProto,
} from "./contracts.js";
import {
  ALL_TONES,
  PALETTE_COLORS,
  STANDARD_PALETTE_INDICES,
  StandardPaletteColor,
  TONES,
  ToneId,
} from "./data/appearance.js";
import { BUILD_CATEGORIES } from "./data/build-menu.js";
import {
  ALL_ITEMS,
  type AssemblingMachineItemId,
  type ChemicalPlantItemId,
  type ConveyorBeltItemId,
  type GroundCombatDroneItemId,
  ITEMS,
  ItemId,
  type LabItemId,
  type PrefabItemId,
  type SmelterItemId,
  type SorterItemId,
} from "./data/items.js";
import {
  CARGO_TABLES,
  GAME_VERSION,
  GRID_METRES,
  LAYER_METRES,
  SURFACE_RADIUS,
  TECH_CAPS,
} from "./data/meta.js";
import { ALL_PREFABS, PREFABS } from "./data/prefabs.js";
import {
  ALL_RECIPES,
  type AssemblingMachineRecipeId,
  type ChemicalPlantRecipeId,
  type FractionatorRecipeId,
  type LabRecipeId,
  type MiniatureParticleColliderRecipeId,
  type OilRefineryRecipeId,
  RECIPES,
  RecipeId,
  RecipeType,
  type SmelterRecipeId,
} from "./data/recipes.js";
import { ALL_SIGNAL_ICONS, SIGNAL_ICONS, SignalIconId } from "./data/signal-icons.js";

export type {
  AlternateModelSpec,
  BuildCategory,
  BuildCategorySlot,
  CargoTables,
  ColliderData,
  IconDescriptor,
  ItemProto,
  LocalizedText,
  LocalPose,
  PortPose,
  PrefabAssemblerSpec,
  PrefabBattleBaseSpec,
  PrefabBeaconSpec,
  PrefabBeltSpec,
  PrefabDesc,
  PrefabDispenserSpec,
  PrefabEjectorSpec,
  PrefabFieldGeneratorSpec,
  PrefabFractionatorSpec,
  PrefabInserterSpec,
  PrefabLabSpec,
  PrefabMarkerSpec,
  PrefabMinerSpec,
  PrefabMonitorSpec,
  PrefabPowerSpec,
  PrefabSiloSpec,
  PrefabStationSpec,
  PrefabStorageSpec,
  PrefabTankSpec,
  PrefabTurretSpec,
  Quaternion,
  RecipeProto,
  SignalIconCategory,
  SignalIconProto,
  TechCaps,
  ToneProto,
  Vector2,
  Vector3,
} from "./contracts.js";
export {
  type AssemblingMachineItemId,
  type AssemblingMachineRecipeId,
  CARGO_TABLES,
  type ChemicalPlantItemId,
  type ChemicalPlantRecipeId,
  type ConveyorBeltItemId,
  type FractionatorRecipeId,
  GAME_VERSION,
  GRID_METRES,
  type GroundCombatDroneItemId,
  ItemId,
  LAYER_METRES,
  type LabItemId,
  type LabRecipeId,
  type MiniatureParticleColliderRecipeId,
  type OilRefineryRecipeId,
  PALETTE_COLORS,
  type PrefabItemId,
  RecipeId,
  RecipeType,
  SignalIconId,
  type SmelterItemId,
  type SmelterRecipeId,
  type SorterItemId,
  STANDARD_PALETTE_INDICES,
  StandardPaletteColor,
  SURFACE_RADIUS,
  TECH_CAPS,
  ToneId,
};

// Lazily initialized O(1) reverse index mapping every primary and alternate `modelIndex` (e.g.
// Splitter layouts 38/39/40) back to its owning primary `PrefabDesc` so blueprint buildings can
// be resolved by model ID without preventing bundlers from tree-shaking `PREFABS` when unused.
// Variant-specific geometry is read from `prefab.alternateModels`. Because `ALL_PREFABS` is sorted
// by ascending `itemId`, keeping the first entry seen deterministically breaks shared-model ties
// (such as `Accumulator` 2206 vs `AccumulatorFull` 2207 on model 46) in favor of the lowest
// `itemId`.
let prefabByModelIndex: ReadonlyMap<number, PrefabDesc> | undefined;

function getPrefabByModelIndexMap(): ReadonlyMap<number, PrefabDesc> {
  if (prefabByModelIndex !== undefined) {
    return prefabByModelIndex;
  }
  const map = new Map<number, PrefabDesc>();
  for (const prefab of ALL_PREFABS) {
    if (!map.has(prefab.modelIndex)) {
      map.set(prefab.modelIndex, prefab);
    }
    for (const alt of prefab.alternateModels) {
      if (!map.has(alt.modelIndex)) {
        map.set(alt.modelIndex, prefab);
      }
    }
  }
  prefabByModelIndex = map;
  return map;
}

// Lazily initialized O(1) recipe buckets grouped by `RecipeType`. Because `ALL_RECIPES` is
// ordered by ascending `id`, each frozen bucket preserves ascending `id` order; missing types
// share the frozen `EMPTY_RECIPES` sentinel to avoid per-call allocations.
let recipesByType: ReadonlyMap<RecipeType, readonly RecipeProto[]> | undefined;

function getRecipesByTypeMap(): ReadonlyMap<RecipeType, readonly RecipeProto[]> {
  if (recipesByType !== undefined) {
    return recipesByType;
  }
  const groups = new Map<RecipeType, RecipeProto[]>();
  for (const recipe of ALL_RECIPES) {
    const list = groups.get(recipe.type);
    if (list !== undefined) {
      list.push(recipe);
    } else {
      groups.set(recipe.type, [recipe]);
    }
  }
  const frozen = new Map<RecipeType, readonly RecipeProto[]>();
  for (const [type, list] of groups) {
    frozen.set(type, Object.freeze(list));
  }
  recipesByType = frozen;
  return frozen;
}

// Paired with `"sideEffects": false`, `/*#__PURE__*/` lets bundlers drop this sentinel when unused.
const EMPTY_RECIPES: readonly RecipeProto[] = /*#__PURE__*/ Object.freeze([]);

let categoryById: ReadonlyMap<number, BuildCategory> | undefined;

function getCategoryByIdMap(): ReadonlyMap<number, BuildCategory> {
  if (categoryById !== undefined) {
    return categoryById;
  }
  categoryById = new Map(BUILD_CATEGORIES.map((c) => [c.id, c]));
  return categoryById;
}

// Why: Under the `typeof id === "number"` guard, stringified numeric keys (`"1101"`, `"NaN"`,
// `"Infinity"`, `"-1"`, `"1.5"`) cannot collide with `Object.prototype` properties, so direct
// indexing avoids the second dictionary probe of `Object.hasOwn`.

/** Returns the native {@link ItemProto} for a known {@link ItemId}. */
export function getItem(id: ItemId): ItemProto;
/** Returns the native {@link ItemProto} for `id`, or `undefined` if unknown. */
export function getItem(id: number): ItemProto | undefined;
export function getItem(id: number): ItemProto | undefined {
  return typeof id === "number" ? (ITEMS as Readonly<Record<number, ItemProto>>)[id] : undefined;
}

/** Returns all 175 native {@link ItemProto} entries ordered by ascending `id`. */
export function getItems(): readonly ItemProto[] {
  return ALL_ITEMS;
}

/** Returns the native {@link PrefabDesc} for a known {@link PrefabItemId}. */
export function getPrefab(itemId: PrefabItemId): PrefabDesc;
/** Returns the native {@link PrefabDesc} for `itemId`, or `undefined` if none exists. */
export function getPrefab(itemId: number): PrefabDesc | undefined;
export function getPrefab(itemId: number): PrefabDesc | undefined {
  return typeof itemId === "number"
    ? (PREFABS as Readonly<Record<number, PrefabDesc>>)[itemId]
    : undefined;
}

/**
 * Returns the owning primary {@link PrefabDesc} matching a primary or alternate `modelIndex`,
 * or `undefined` if unknown.
 *
 * For multi-model buildings (such as Splitter `38`/`39`/`40`), top-level `portPoses` and
 * `buildColliders` belong to the primary model; read variant-specific ports and colliders from
 * `prefab.alternateModels`. When multiple items share a `modelIndex` (such as `Accumulator` and
 * `AccumulatorFull` sharing model `46`), returns the entry with the lowest `itemId`.
 */
export function getPrefabByModelIndex(modelIndex: number): PrefabDesc | undefined {
  return getPrefabByModelIndexMap().get(modelIndex);
}

/** Returns all 61 native {@link PrefabDesc} entries ordered by ascending `itemId`. */
export function getPrefabs(): readonly PrefabDesc[] {
  return ALL_PREFABS;
}

/** Returns the native {@link RecipeProto} for a known {@link RecipeId}. */
export function getRecipe(id: RecipeId): RecipeProto;
/** Returns the native {@link RecipeProto} for `id`, or `undefined` if unknown. */
export function getRecipe(id: number): RecipeProto | undefined;
export function getRecipe(id: number): RecipeProto | undefined {
  return typeof id === "number"
    ? (RECIPES as Readonly<Record<number, RecipeProto>>)[id]
    : undefined;
}

/** Returns all 162 native {@link RecipeProto} entries ordered by ascending `id`. */
export function getRecipes(): readonly RecipeProto[] {
  return ALL_RECIPES;
}

/** Returns all native {@link RecipeProto} entries matching `type`, ordered by ascending `id`. */
export function getRecipesByType(type: RecipeType): readonly RecipeProto[];
/** Returns all native {@link RecipeProto} entries matching `type`, or an empty array if unknown. */
export function getRecipesByType(type: number): readonly RecipeProto[];
export function getRecipesByType(type: number): readonly RecipeProto[] {
  return getRecipesByTypeMap().get(type as RecipeType) ?? EMPTY_RECIPES;
}

/** Returns the native {@link SignalIconProto} for a known {@link SignalIconId}. */
export function getSignalIcon(id: SignalIconId): SignalIconProto;
/** Returns the native {@link SignalIconProto} for `id`, or `undefined` if unknown. */
export function getSignalIcon(id: number): SignalIconProto | undefined;
export function getSignalIcon(id: number): SignalIconProto | undefined {
  return typeof id === "number"
    ? (SIGNAL_ICONS as Readonly<Record<number, SignalIconProto>>)[id]
    : undefined;
}

/** Returns all 706 native {@link SignalIconProto} entries ordered by ascending `id`. */
export function getSignalIcons(): readonly SignalIconProto[] {
  return ALL_SIGNAL_ICONS;
}

/** Returns the native {@link ToneProto} for a known {@link ToneId}. */
export function getTone(id: ToneId): ToneProto;
/** Returns the native {@link ToneProto} for `id`, or `undefined` if unknown. */
export function getTone(id: number): ToneProto | undefined;
export function getTone(id: number): ToneProto | undefined {
  return typeof id === "number" ? (TONES as Readonly<Record<number, ToneProto>>)[id] : undefined;
}

/** Returns all 24 native {@link ToneProto} entries ordered by ascending `id`. */
export function getTones(): readonly ToneProto[] {
  return ALL_TONES;
}

/** Returns the 8-digit RGBA hex string for a known {@link StandardPaletteColor}. */
export function getPaletteColor(index: StandardPaletteColor): string;
/** Returns the 8-digit RGBA hex string at palette `index` (`0..255`), or `undefined` if out of range. */
export function getPaletteColor(index: number): string | undefined;
export function getPaletteColor(index: number): string | undefined {
  // Reject non-number/coercible JS keys (such as `"1"`, `[1]`, `"length"`, `"toString"`) as well
  // as floats, `NaN`, `±Infinity`, and out-of-bounds indices before indexing `PALETTE_COLORS`.
  if (!Number.isInteger(index) || index < 0 || index >= PALETTE_COLORS.length) {
    return undefined;
  }
  return PALETTE_COLORS[index];
}

/** Returns the native {@link BuildCategory} for a known category `id` (`1..9`). */
export function getBuildCategory(id: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9): BuildCategory;
/** Returns the native {@link BuildCategory} by category `id` (`1..9`), or `undefined` if absent. */
export function getBuildCategory(id: number): BuildCategory | undefined;
export function getBuildCategory(id: number): BuildCategory | undefined {
  return getCategoryByIdMap().get(id);
}

/** Returns all 9 native {@link BuildCategory} entries ordered by {@link BuildCategory.order}. */
export function getBuildCategories(): readonly BuildCategory[] {
  return BUILD_CATEGORIES;
}
