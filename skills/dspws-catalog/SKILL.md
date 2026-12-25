---
name: dspws-catalog
description: Use when querying Dyson Sphere Program static items, recipes, building prefabs, colliders, ports, slots, signal icons, speaker tones, or palette colors with @dspws/catalog.
---

# `@dspws/catalog` Agent Guide

`@dspws/catalog` is a zero-dependency, deeply frozen static game catalog for *Dyson Sphere Program* (`0.10.35.29659`).

## Key Lookups

```ts
import {
  getBuildCategory,
  getItem,
  getPaletteColor,
  getPrefab,
  getPrefabByModelIndex,
  getRecipe,
  getRecipesByType,
  getSignalIcon,
  getTone,
  ItemId,
  RecipeId,
  RecipeType,
  SignalIconId,
  StandardPaletteColor,
  ToneId,
} from "@dspws/catalog";

const item = getItem(ItemId.ArcSmelter);
const prefab = getPrefab(ItemId.ArcSmelter);
const splitter = getPrefabByModelIndex(39); // Owning primary Splitter PrefabDesc (38=A, 39=B, 40=C)
const splitterB = splitter?.alternateModels.find((m) => m.modelIndex === 39); // Layout B ports & colliders
const recipe = getRecipe(RecipeId.IronIngot);
const smeltRecipes = getRecipesByType(RecipeType.Smelt);
const category = getBuildCategory(1);
const signal = getSignalIcon(SignalIconId.IronOre);
const tone = getTone(ToneId.Alarm1);
const redHex = getPaletteColor(StandardPaletteColor.Red);
```

## Critical Invariants & Pitfalls

1. Native game units (no pre-conversion):
   - Coordinates are Unity left-handed Y-up metres (`GRID_METRES`, `LAYER_METRES`).
   - Timings are in 60 Hz ticks (`recipe.timeSpend / 60` = seconds).
   - `assembler.speed`, `miner.period`, `inserter.stt`, and `turret` intervals (`rof`, `roundInterval`, `muzzleInterval`) are `10000`-scaled fixed-point integers (`10000` = `1.0×`).
   - `lab.researchSpeed` is `1` on both `MatrixLab` and `SelfEvolutionLab`; the 3× speedup of `SelfEvolutionLab` comes from `lab.assembleSpeed` (`10000` vs `30000`).
   - `CARGO_TABLES` (`incTable`, `accTable`, `powerTable`) are proliferator bonus/penalty tables indexed by points `0..10` in `0.001` units.
   - Energy values are joules per tick (`× 60` = watts).
2. `getPrefabByModelIndex(modelIndex)` resolves any primary or alternate `modelIndex` back to the owning primary `PrefabDesc`, whose top-level `portPoses`, `buildCollider`, `buildColliders`, `selectCenter`, and `selectSize` belong to the primary model (for example, Splitter Layout A `38`). For Splitter Layout B (`39`) or C (`40`), look up `prefab.alternateModels.find((m) => m.modelIndex === modelIndex)` for variant-specific ports, colliders, `hasBuildCollider`, `buildCollider`, `lapJoint`, `cullingHeight`, `landPoints`, `selectCenter`, and `selectSize`.
3. Shared-model tie-breaking and exclusions: when multiple items share a `modelIndex` (`Accumulator` `2206` and `AccumulatorFull` `2207` on model `46`), `getPrefabByModelIndex(46)` returns the lowest `itemId` (`2206`). `OrbitalCollector` (`2105`) and `Foundation` (`1131`) are excluded from prefabs as non-ground items.
4. `SignalIconProto.protoId` overlaps across namespaces: always branch on `category` (`"Item"` → `getItem`, `"Recipe"` → `getRecipe`). `"Tech"` IDs overlap numerically with `ItemId` (e.g., signal `41001` has `protoId: 1001`, a tech ID rather than `ItemId.IronOre`).
5. `PALETTE_COLORS` stores 256 uppercase 8-digit `RRGGBBAA` strings with no `#` prefix; index `0` is `"FFFFFF00"` (fully transparent).
6. Localized strings preserve verbatim game formatting, including leading/trailing whitespace and suffixes such as `" - Thruster"` and `"Transportation (6) "`.
7. Every returned object and array is deeply frozen at runtime. Do not mutate them; share references directly without cloning.
8. Overload symmetry:
   - Known union members (`ItemId`, `PrefabItemId`, `RecipeId`, `SignalIconId`, `ToneId`, `StandardPaletteColor`, or build category `1..9`) return non-nullable values (`getPaletteColor(StandardPaletteColor): string`, `getBuildCategory(1..9): BuildCategory`).
   - Arbitrary `number` arguments return `T | undefined`.
   - `getRecipesByType(RecipeType | number)` always returns a `readonly RecipeProto[]` (a shared frozen empty array for unknown or empty numeric types).

## Reference Docs

- Exact TypeScript contract: `spec/index.d.ts`
- Units, coordinates, `PrefabDesc` subsystems, invariants, and native DSP quirks: `docs/data-model.md`
