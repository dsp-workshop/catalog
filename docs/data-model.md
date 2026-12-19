# Catalog Data Model, Invariants & Native Game Units

English | [简体中文](./data-model.zh-CN.md)

`@dspws/catalog` preserves *Dyson Sphere Program* (`GAME_VERSION = "0.10.35.29659"`) static prototypes in their **exact native game units, coordinate frames, and raw text formatting** with zero lossy pre-conversion.

## 1. Coordinate & Unit Conventions

- **Spatial coordinates**: Unity left-handed **Y-up** local metres (`Vector3 { x, y, z }`, `Quaternion { x, y, z, w }`).
  - `SURFACE_RADIUS = Math.fround(200.2)` (planet build surface radius in Unity `float32` metres).
  - `GRID_METRES = Math.fround(200.2 * ((2 * Math.PI) / 1000))` (`≈ 1.257893681526184`, equatorial arc length per blueprint grid cell across 1,000 cells).
  - `LAYER_METRES = Math.fround(4 / 3)` (`≈ 1.3333333730697632`, vertical height per belt/stacking layer).
- **Time**: Native simulation runs at **60 ticks/second**.
  - Recipe `timeSpend` is in ticks (`60` ticks = `1.0` second).
  - Building `assembler.speed` uses the game's fixed-point `10000` = `1.0×` scale (e.g., `7500` = `0.75×`, `15000` = `1.5×`).
- **Energy & Power**: Stored in raw joules per tick (`× 60` = watts).
- **Cargo & Tech Tables**:
  - `CARGO_TABLES` preserves DSP's `0.001`-scaled integer cargo speed/multiplier lookup tables.
  - `TECH_CAPS` exposes maximum tech progression limits (e.g., max stack heights, station delivery caps).

## 2. Verbatim Game-Data Fidelity

- **Raw strings preserved verbatim**: Localized names and category titles retain original game formatting, including leading/trailing whitespace, dashes (for example `" - Thruster"`), and hotkey suffixes (for example `"Transportation (6) "`). Cleaning or formatting strings for display is downstream responsibility.
- **Minimal schema by design**: Only fields required for static lookup and simulation are included. For example, `ToneProto` stores `englishName` only, and `SignalIconProto` stores `{ id, symbol, category, protoId }` without localized labels or icon descriptors.

## 3. Primary Lookups & Multi-Model Prefabs

All lookup tables are deeply immutable at runtime and provide `O(1)` access:

| Lookup | Input | Notes |
| --- | --- | --- |
| `getItem(id)` | `ItemId` / `number` | Returns `ItemProto` (`name: LocalizedText`, `icon`, `stackSize`, `modelIndex`, etc.) |
| `getPrefab(itemId)` | `PrefabItemId` / `number` | Returns primary `PrefabDesc` for a buildable item |
| `getPrefabByModelIndex(modelIndex)` | `number` | Resolves any primary or alternate `modelIndex` (such as Splitter `38`, `39`, `40`) back to the owning primary `PrefabDesc`; read variant-specific ports/colliders from `prefab.alternateModels` |
| `getRecipe(id)` / `getRecipesByType(type)` | `RecipeId` / `number` · `RecipeType` / `number` | `getRecipesByType` returns a shared immutable array per `RecipeType` (empty frozen array for unknown numeric types) |
| `getSignalIcon(id)` | `SignalIconId` / `number` | Returns `SignalIconProto` with `SignalIconCategory` (`"Signal" \| "Item" \| "Vein" \| "Recipe" \| "Tech"`) |
| `getTone(id)` / `getPaletteColor(index)` | `ToneId` / `number` · `StandardPaletteColor` / `number` (`0..255`) | Speaker alarm tones (`24`) and 8-digit RGBA hex palette (`256` colors, non-nullable for `StandardPaletteColor`, with `STANDARD_PALETTE_INDICES`) |
| `getBuildCategory(id)` | `1..9` / `number` | Build bar categories with ordered slot assignments (non-nullable for known IDs `1..9`) |

### Multi-Model Prefab Lookup Semantics

`getPrefabByModelIndex(modelIndex)` maps any primary or alternate `modelIndex` back to the **owning primary `PrefabDesc`**:

- For multi-model buildings such as `Splitter` (`modelIndex` `38`, `39`, `40`), `getPrefabByModelIndex(38)`, `getPrefabByModelIndex(39)`, and `getPrefabByModelIndex(40)` all return the **same primary `Splitter` `PrefabDesc`**, whose top-level `portPoses` and `buildColliders` belong to Layout A (`modelIndex: 38`).
- Callers that need variant-specific geometry (ports, colliders, `lapJoint`, `cullingHeight`, `landPoints`) **must** resolve the matching entry from `prefab.alternateModels`:

```ts
const prefab = getPrefabByModelIndex(modelIndex);
const variant = prefab?.alternateModels.find((m) => m.modelIndex === modelIndex);
```

## 4. Collection & Lookup Invariants

- **Deep immutability**: Every exported table, prototype record, array, and returned collection is deeply frozen at runtime so callers can share references safely without defensive copying.
- **Deterministic collection ordering**: `getItems()`, `getPrefabs()`, `getRecipes()`, `getRecipesByType(type)`, `getSignalIcons()`, and `getTones()` are sorted by ascending numeric ID (`itemId` for prefabs). `getBuildCategories()` is sorted by ascending `BuildCategory.order`.
- **Shared `modelIndex` tie-breaking**: When multiple items share the same `modelIndex`—specifically `Accumulator` (`2206`) and `AccumulatorFull` (`2207`) both referencing `modelIndex: 46`—`getPrefabByModelIndex(46)` deterministically resolves to the entry with the lowest `itemId` (`2206`).
- **Ground-only `PREFABS` table**: `OrbitalCollector` (`2105`) and `Foundation` (`1131`) are present in `ITEMS` and `BUILD_CATEGORIES`, but are intentionally excluded from `PREFABS` because they are not ground-placed building prefabs. `PrefabStationSpec.isCollector` is still preserved on the type for native schema fidelity.
- **8-digit RGBA palette**: `PALETTE_COLORS` stores 256 uppercase 8-digit `RRGGBBAA` hex strings (not 6-digit RGB). Index `0` is `"FFFFFF00"` (fully transparent). `getPaletteColor(index)` rejects non-integers and out-of-range indices outside `[0, 255]`.

## 5. Composable `PrefabDesc` Subsystems

Every `PrefabDesc` shares core placement geometry (`buildColliders`, `portPoses`, `slotPoses`, `addonAreaPoses`, `addonAreaColPoses`, `addonAreaSize`, `landPoints`, `waterPoints`, `lapJoint`, `multiLevel`, `dragBuild`, `alternateModels`) plus optional typed subsystem blocks present only when relevant:

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`.

Check subsystem presence directly (e.g., `if (prefab.station) { ... }`) for narrow TypeScript typing without casting.

## 6. Native DSP Data Quirks

- **Miner types**: `PrefabMinerSpec.type` uses native enum values `1 = Water`, `2 = Vein`, `3 = Oil`.
- **10000-scaled timing fields**: `PrefabMinerSpec.period`, `PrefabInserterSpec.stt`, and `PrefabTurretSpec` timing fields (`rof`, `roundInterval`, `muzzleInterval`) are 10000-scaled native integers, not raw ticks.
- **Lab speed scaling**: `PrefabLabSpec.researchSpeed` is `1` on both `MatrixLab` and `SelfEvolutionLab`; the 3× speedup of `SelfEvolutionLab` comes from `assembleSpeed` (`10000` vs `30000`).
- **Inclusive `alternateModels`**: `PrefabDesc.alternateModels` on `Splitter` contains all three models `[38, 39, 40]`, including the primary model `38`.
- **Reused placement arrays**: `addonAreaPoses`, `addonAreaColPoses`, and `addonAreaSize` also appear on `LogisticsDistributor` (`addonType: 2`) in addition to belt-mounted addons; `waterPoints` also appear on `GeothermalPowerStation` for lava placement checks.
