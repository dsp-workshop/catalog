# Catalog Data Model, Invariants & Native Game Units

English | [简体中文](./data-model.zh-CN.md)

`@dspws/catalog` preserves *Dyson Sphere Program* (`GAME_VERSION = "0.10.35.29659"`) static prototypes in their exact native game units, coordinate frames, and raw text formatting without lossy pre-conversion.

## 1. Coordinate & Unit Conventions

Spatial coordinates use Unity left-handed Y-up local metres (`Vector3 { x, y, z }`, `Quaternion { x, y, z, w }`):

- `SURFACE_RADIUS = Math.fround(200.2)` (planet build surface radius in Unity `float32` metres).
- `GRID_METRES = Math.fround(200.2 * ((2 * Math.PI) / 1000))` (`≈ 1.257893681526184`, equatorial arc length per blueprint grid cell across 1,000 cells).
- `LAYER_METRES = Math.fround(4 / 3)` (`≈ 1.3333333730697632`, vertical height per belt or stacking layer).

Native simulation time runs at 60 ticks/second:

- Recipe `timeSpend` is in ticks (`60` ticks = `1.0` second).
- Building `assembler.speed` uses the game's fixed-point `10000` = `1.0×` scale (for example, `7500` = `0.75×`, `15000` = `1.5×`).

Energy and power values are stored in raw joules per tick (`× 60` = watts). `CARGO_TABLES` preserves DSP's `0.001`-scaled integer cargo speed and multiplier lookup tables, and `TECH_CAPS` exposes maximum tech progression limits (such as max stack heights and station delivery caps).

## 2. Verbatim Game-Data Fidelity

- Localized names and category titles keep original game formatting, including leading/trailing whitespace, dashes (for example `" - Thruster"`), and hotkey suffixes (for example `"Transportation (6) "`). Cleaning or formatting strings for display is left to callers.
- Only fields required for static lookup and simulation are included. For example, `ToneProto` stores `englishName` only, and `SignalIconProto` stores `{ id, symbol, category, protoId }` without localized labels or icon descriptors.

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

For multi-model buildings such as `Splitter` (`modelIndex` `38`, `39`, `40`), `getPrefabByModelIndex(38)`, `getPrefabByModelIndex(39)`, and `getPrefabByModelIndex(40)` all return the same primary `Splitter` `PrefabDesc`, whose top-level `portPoses` and `buildColliders` belong to Layout A (`modelIndex: 38`).

Callers that need variant-specific geometry (ports, colliders, `lapJoint`, `cullingHeight`, `landPoints`) need to look up the matching entry in `prefab.alternateModels`:

```ts
const prefab = getPrefabByModelIndex(modelIndex);
const variant = prefab?.alternateModels.find((m) => m.modelIndex === modelIndex);
```

## 4. Collection & Lookup Invariants

- Every exported table, prototype record, array, and returned collection is deeply frozen at runtime so callers can share references safely without copying.
- `getItems()`, `getPrefabs()`, `getRecipes()`, `getRecipesByType(type)`, `getSignalIcons()`, and `getTones()` are sorted by ascending numeric ID (`itemId` for prefabs). `getBuildCategories()` is sorted by ascending `BuildCategory.order`.
- When multiple items share the same `modelIndex` (specifically `Accumulator` `2206` and `AccumulatorFull` `2207`, both referencing `modelIndex: 46`), `getPrefabByModelIndex(46)` resolves deterministically to the entry with the lowest `itemId` (`2206`).
- `OrbitalCollector` (`2105`) and `Foundation` (`1131`) are present in `ITEMS` and `BUILD_CATEGORIES`, but are excluded from `PREFABS` because they are not ground-placed building prefabs. `PrefabStationSpec.isCollector` remains on the type to match the native schema.
- `PALETTE_COLORS` stores 256 uppercase 8-digit `RRGGBBAA` hex strings (not 6-digit RGB). Index `0` is `"FFFFFF00"` (fully transparent). `getPaletteColor(index)` rejects non-integers and indices outside `[0, 255]`.

## 5. Composable `PrefabDesc` Subsystems

Every `PrefabDesc` shares core placement geometry (`buildColliders`, `portPoses`, `slotPoses`, `addonAreaPoses`, `addonAreaColPoses`, `addonAreaSize`, `landPoints`, `waterPoints`, `lapJoint`, `multiLevel`, `dragBuild`, `alternateModels`) plus optional typed subsystem blocks present only when relevant:

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`.

Check subsystem presence directly (e.g., `if (prefab.station) { ... }`) for narrow TypeScript typing without casting.

## 6. Native DSP Data Quirks

- `PrefabMinerSpec.type` uses native enum values `1 = Water`, `2 = Vein`, `3 = Oil`.
- `PrefabMinerSpec.period`, `PrefabInserterSpec.stt`, and `PrefabTurretSpec` timing fields (`rof`, `roundInterval`, `muzzleInterval`) are 10000-scaled native integers, not raw ticks.
- `PrefabLabSpec.researchSpeed` is `1` on both `MatrixLab` and `SelfEvolutionLab`; the 3× speedup of `SelfEvolutionLab` comes from `assembleSpeed` (`10000` vs `30000`).
- `PrefabDesc.alternateModels` on `Splitter` contains all three models `[38, 39, 40]`, including the primary model `38`.
- `addonAreaPoses`, `addonAreaColPoses`, and `addonAreaSize` also appear on `LogisticsDistributor` (`addonType: 2`) in addition to belt-mounted addons; `waterPoints` also appear on `GeothermalPowerStation` for lava placement checks.
