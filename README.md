# `@dspws/catalog`

English | [简体中文](./README.zh-CN.md)

Zero-dependency, pure ES2024 TypeScript static game catalog for *Dyson Sphere Program* (items, prefabs, recipes, signal icons, speaker tones, 256-color palette, and build menu).

Part of the [DSP Workshop](https://dspws.net) open-source ecosystem.

## What Is Included

All data is aligned with *Dyson Sphere Program* **`0.10.35.29659`**, deeply frozen at runtime, and preserved in native game units and coordinates (Unity Y-up metres, 60 Hz ticks, raw energy per tick):

- **Items (`175`)**: `ItemId`, `PrefabItemId`, upgrade-chain item unions (`ConveyorBeltItemId`, `SorterItemId`, `AssemblingMachineItemId`, `SmelterItemId`, `ChemicalPlantItemId`, `LabItemId`), `GroundCombatDroneItemId`, `getItem(id)`, `getItems()`.
- **Prefabs (`61`)**: Native `PrefabDesc` records with colliders (`buildColliders`), conveyor ports (`portPoses`), sorter slots (`slotPoses`), addon attachment areas (`addonAreaPoses`, `addonAreaColPoses`, `addonAreaSize`), land/water points, stacking joints, and drag-build metadata. Multi-model variants live in `alternateModels` (Splitter layouts `A`/`B`/`C`, models `38`–`40`).
  - Optional typed subsystems: `power`, `belt`, `inserter`, `assembler`, `lab`, `fractionator`, `monitor`, `storage`, `tank`, `dispenser`, `station`, `miner`, `ejector`, `silo`, `turret`, `beacon`, `fieldGenerator`, `battleBase`, and `marker`.
  - Lookups: `getPrefab(itemId)`, `getPrefabByModelIndex(modelIndex)`, and `getPrefabs()`.
- **Recipes (`162`)**: `RecipeType`, `RecipeId`, facility-scoped recipe unions (`AssemblingMachineRecipeId`, `SmelterRecipeId`, `ChemicalPlantRecipeId`, `OilRefineryRecipeId`, `MiniatureParticleColliderRecipeId`, `FractionatorRecipeId`, `LabRecipeId`), `getRecipe(id)`, `getRecipes()`, `getRecipesByType(type)`.
- **Signal Icons (`706`)**: `SignalIconId`, `SignalIconCategory`, `getSignalIcon(id)`, `getSignalIcons()`.
- **Appearance (`24` tones, `256` palette colors)**: `ToneId`, `StandardPaletteColor`, `PALETTE_COLORS`, `STANDARD_PALETTE_INDICES`, `getTone(id)`, `getTones()`, `getPaletteColor(index)`.
- **Build Menu (`9` categories)**: `getBuildCategory(id)`, `getBuildCategories()`.
- **Constants & Progression Tables**: `GAME_VERSION`, `GRID_METRES`, `LAYER_METRES`, `SURFACE_RADIUS`, `TECH_CAPS`, `CARGO_TABLES`.

## Installation

```bash
pnpm add @dspws/catalog
```

## Usage

```ts
import {
  GAME_VERSION,
  getBuildCategories,
  getItem,
  getPrefab,
  getPrefabByModelIndex,
  getRecipe,
  getRecipesByType,
  ItemId,
  RecipeId,
  RecipeType,
} from "@dspws/catalog";

console.log("Aligned DSP version:", GAME_VERSION);

const smelterItem = getItem(ItemId.ArcSmelter);
const smelterPrefab = getPrefab(ItemId.ArcSmelter);
const splitter = getPrefabByModelIndex(39);
const splitterLayoutB = splitter?.alternateModels.find((m) => m.modelIndex === 39);
const ironRecipe = getRecipe(RecipeId.IronIngot);
const smeltRecipes = getRecipesByType(RecipeType.Smelt);
const categories = getBuildCategories();
```

## Design Guarantees

- Uses only standard ES2024 built-ins with no Node.js or DOM globals and zero runtime dependencies; runs identically in Node.js (`>=22`), browsers, and Web Workers.
- Exported arrays and records are deeply frozen at runtime, so callers can share catalog references directly without copying.
- Primary ID lookups (`getItem`, `getPrefab`, `getRecipe`, `getSignalIcon`, `getTone`, `getPaletteColor`) run in `O(1)` directly on frozen tables, returning `T` for known ID unions and `T | undefined` for arbitrary `number`s. Secondary lookups (`getPrefabByModelIndex`, `getRecipesByType`, `getBuildCategory`) lazily build their `Map` index once on first call and run in `O(1)` thereafter (`getRecipesByType` returns a shared frozen empty array on unknown or empty types), allowing bundlers to tree-shake unused tables.
- Public exports are verified bidirectionally against [spec/index.d.ts](./spec/index.d.ts).

## Documentation & Agent Skill

- [Data Model, Invariants & Native Game Units](./docs/data-model.md): Unity Y-up metres, 60 Hz ticks, fixed-point speed/energy units, verbatim game-data fidelity, `PrefabDesc` subsystems, multi-model lookup rules, tie-breaking invariants, and native DSP quirks.
- [Agent Skill (`SKILL.md`)](./skills/dspws-catalog/SKILL.md): Concise reference for AI coding agents querying `@dspws/catalog` (installable via `npx skills add dsp-workshop/catalog`).

## Development

```bash
pnpm install
pnpm build
pnpm check
```

`pnpm check` runs TypeScript type checking, Biome lint and formatting checks, `check:spec`, and Vitest tests.

## License & Disclaimer

Licensed under the [MIT License](./LICENSE) (`Copyright (c) 2026 dsp-workshop`).

This is an independent third-party library. *Dyson Sphere Program* and its underlying game data definitions belong to Youthcat Studio.
