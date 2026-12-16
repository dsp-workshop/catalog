# Catalog Data Model & Native Game Units

English | [简体中文](./data-model.zh-CN.md)

`@dspws/catalog` preserves *Dyson Sphere Program* (`GAME_VERSION = "0.10.35.29659"`) static prototypes in their **exact native game units and coordinate frames** with zero lossy pre-conversion.

## 1. Coordinate & Unit Conventions

- **Spatial coordinates**: Unity left-handed **Y-up** local metres (`Vector3 { x, y, z }`, `Quaternion { x, y, z, w }`).
  - `GRID_METRES = 1.2566370614359172` (equatorial arc length per blueprint grid cell on a `SURFACE_RADIUS = 200` m planet, `2π × 200 / 1000`).
  - `LAYER_METRES = 1.3333333333333333` (vertical height per belt/stacking layer).
- **Time**: Native simulation runs at **60 ticks/second**.
  - Recipe `timeSpend` is in ticks (`60` ticks = `1.0` second).
  - Building `assembler.speed` uses the game's fixed-point `10000` = `1.0×` scale (e.g., `7500` = `0.75×`, `15000` = `1.5×`).
- **Energy & Power**: Stored in raw joules per tick (`× 60` = watts).
- **Cargo & Tech Tables**:
  - `CARGO_TABLES` preserves DSP's `0.001`-scaled integer cargo speed/multiplier lookup tables.
  - `TECH_CAPS` exposes maximum tech progression limits (e.g., max stack heights, station delivery caps).

## 2. Primary Lookups & `PrefabDesc` Variants

All lookup tables are deeply frozen (`Object.freeze`) at module load and backed by `O(1)` indexed maps:

| Lookup | Input | Notes |
| --- | --- | --- |
| `getItem(id)` | `ItemId` / `number` | Returns `ItemProto` (`name: LocalizedText`, `icon`, `stackSize`, `prefabModelIndex`, etc.) |
| `getPrefab(itemId)` | `PrefabItemId` / `number` | Returns primary `PrefabDesc` for a buildable item |
| `getPrefabByModelIndex(modelIndex)` | `number` | Resolves **alternate model variants** such as Splitter layouts `A`/`B`/`C` (`modelIndex` `38`, `39`, `40`) whose ports and colliders differ |
| `getRecipe(id)` / `getRecipesByType(type)` | `RecipeId` / `RecipeType` | `getRecipesByType` returns a shared frozen array per `RecipeType` |
| `getSignalIcon(id)` | `SignalIconId` / `number` | Returns `SignalIconProto` with category (`signal`, `item`, `recipe`, `vein`, `tech`) |
| `getTone(id)` / `getPaletteColor(index)` | `ToneId` / `0..255` | Speaker alarm tones (`24`) and native RGB palette (`256` colors, with `STANDARD_PALETTE_INDICES`) |
| `getBuildCategory(id)` | `1..9` | Build bar categories with ordered slot assignments |

## 3. Composable `PrefabDesc` Subsystems

Every `PrefabDesc` shares core placement geometry (`buildColliders`, `ports`, `slots`, `addonAreaPos/Size`, `landPoints`, `waterPoints`, `lapJoint`, `multiLevel`, `dragBuild`, `alternateModels`) plus optional typed subsystem blocks present only when relevant:

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`.

Check subsystem presence directly (e.g., `if (prefab.station) { ... }`) for narrow TypeScript typing without casting.
