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
const splitterB = getPrefabByModelIndex(39); // Layout B alternate model (38=A, 39=B, 40=C)
const smeltRecipes = getRecipesByType(RecipeType.Smelt);
void GAME_VERSION, getBuildCategories, getPaletteColor, getRecipe(RecipeId.IronIngot), getSignalIcon, getTone, item, prefab, splitterB, smeltRecipes;
```

## Critical Invariants & Pitfalls

1. **Native game units (no pre-conversion)**:
   - Coordinates are Unity left-handed **Y-up** metres (`GRID_METRES`, `LAYER_METRES`).
   - Timings are in **60 Hz ticks** (`recipe.timeSpend / 60` = seconds).
   - Assembler speed uses `10000` = `1.0×` fixed-point scale.
   - Energy values are joules per tick (`× 60` = watts).
2. **`getPrefab(itemId)` vs `getPrefabByModelIndex(modelIndex)`**: Always use `getPrefabByModelIndex` when handling multi-model buildings (notably Splitters with `modelIndex` `38`, `39`, `40`) so you get the exact layout's ports and colliders.
3. **Deeply frozen immutable data**: Every returned object and array is frozen at runtime. Do not mutate returned objects or arrays; share references freely without cloning.
4. **Dual overloads**: Passing a known union member (`ItemId`, `PrefabItemId`, `RecipeId`, `SignalIconId`, `ToneId`) returns a non-nullable prototype; passing an arbitrary `number` returns `Proto | undefined`.

## Reference Docs

- Exact TypeScript contract: `spec/index.d.ts`
- Units, coordinates, and `PrefabDesc` subsystems: `docs/data-model.md`
