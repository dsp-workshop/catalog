# `@dspws/catalog`

Zero-dependency Dyson Sphere Program native static game catalog in TypeScript.

## What Is Included

All data matches Dyson Sphere Program (`0.10.35.29659`) and is preserved in native game units and coordinates (Unity Y-up metres, 60 Hz ticks, raw energy per tick):

- **Items (`175`)**: `ItemId`, `PrefabItemId`, upgrade-chain item unions, `getItem(id)`, `getItems()`
- **Prefabs (`61`)**: Native `PrefabDesc` with colliders, ports, slots, addon areas, land/water points, stacking joints, multi-model variants (Splitter models `38`–`40`), drag-build metadata, and optional subsystem descriptors (`power`, `belt`, `inserter`, `assembler`, `lab`, `fractionator`, `monitor`, `storage`, `tank`, `dispenser`, `station`, `miner`, `ejector`, `silo`, `turret`, `beacon`, `fieldGenerator`, `battleBase`, `marker`), via `getPrefab(itemId)`, `getPrefabByModelIndex(modelIndex)`, `getPrefabs()`
- **Recipes (`162`)**: `RecipeType`, `RecipeId`, facility-scoped recipe unions, `getRecipe(id)`, `getRecipes()`, `getRecipesByType(type)`
- **Signal Icons (`706`)**: `SignalIconId`, `getSignalIcon(id)`, `getSignalIcons()`
- **Appearance (`24` tones, `256` palette colors)**: `ToneId`, `StandardPaletteColor`, `PALETTE_COLORS`, `STANDARD_PALETTE_INDICES`, `getTone(id)`, `getTones()`, `getPaletteColor(index)`
- **Build Menu (`9` categories)**: `getBuildCategory(id)`, `getBuildCategories()`
- **Constants & Tables**: `GAME_VERSION`, `GRID_METRES`, `LAYER_METRES`, `SURFACE_RADIUS`, `TECH_CAPS`, `CARGO_TABLES`

## Usage

```ts
import {
  getBuildCategories,
  getItem,
  getPrefab,
  getRecipe,
  getRecipesByType,
  ItemId,
  RecipeId,
  RecipeType,
} from "@dspws/catalog";

const smelterItem = getItem(ItemId.ArcSmelter);
const smelterPrefab = getPrefab(ItemId.ArcSmelter);
const ironRecipe = getRecipe(RecipeId.IronIngot);
const smeltRecipes = getRecipesByType(RecipeType.Smelt);
const categories = getBuildCategories();
```

## Development

```bash
pnpm check
pnpm build
```
