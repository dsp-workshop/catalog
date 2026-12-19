---
name: dspws-catalog
description: Use when querying Dyson Sphere Program static items, recipes, building prefabs, colliders, ports, slots, signal icons, speaker tones, or palette colors with @dspws/catalog.
---

# `@dspws/catalog` Agent Guide

`@dspws/catalog` is a zero-dependency, deeply frozen static game catalog for *Dyson Sphere Program* (`0.10.35.29659`).

## Key Lookups

```ts
import {
  GAME_VERSION,
  getBuildCategories,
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
} from "@dspws/catalog";

const item = getItem(ItemId.ArcSmelter);
const prefab = getPrefab(ItemId.ArcSmelter);
const splitter = getPrefabByModelIndex(39); // Owning primary Splitter PrefabDesc (38=A, 39=B, 40=C)
const splitterB = splitter?.alternateModels.find((m) => m.modelIndex === 39); // Layout B ports & colliders
const smeltRecipes = getRecipesByType(RecipeType.Smelt);
void GAME_VERSION, getBuildCategories, getPaletteColor, getRecipe(RecipeId.IronIngot), getSignalIcon, getTone, item, prefab, splitterB, smeltRecipes;
```

## Critical Invariants & Pitfalls

1. **Native game units (no pre-conversion)**:
   - Coordinates are Unity left-handed **Y-up** metres (`GRID_METRES`, `LAYER_METRES`).
   - Timings are in **60 Hz ticks** (`recipe.timeSpend / 60` = seconds).
   - Assembler speed uses `10000` = `1.0×` fixed-point scale.
   - Energy values are joules per tick (`× 60` = watts).
2. **`getPrefab(itemId)` vs `getPrefabByModelIndex(modelIndex)`**: `getPrefabByModelIndex(modelIndex)` resolves any primary or alternate `modelIndex` back to the owning primary `PrefabDesc` (whose top-level `portPoses`/`buildColliders` belong to the primary model, e.g. Splitter Layout A `38`). For Splitter Layout B (`39`) or C (`40`) ports and colliders, always look up `prefab.alternateModels.find((m) => m.modelIndex === modelIndex)`.
3. **Deeply frozen immutable data**: Every returned object and array is frozen at runtime. Do not mutate returned objects or arrays; share references freely without cloning.
4. **Overload symmetry**: Passing a known union member (`ItemId`, `PrefabItemId`, `RecipeId`, `SignalIconId`, `ToneId`, `StandardPaletteColor`, or build category `1..9`) returns a non-nullable prototype or hex string (`getPaletteColor(StandardPaletteColor): string`, `getBuildCategory(1..9): BuildCategory`); passing an arbitrary `number` returns `T | undefined`. `getRecipesByType(RecipeType | number)` always returns a `readonly RecipeProto[]` (a shared frozen empty array for unknown numeric types).

## Reference Docs

- Exact TypeScript contract: `spec/index.d.ts`
- Units, coordinates, `PrefabDesc` subsystems, invariants, and native DSP quirks: `docs/data-model.md`
