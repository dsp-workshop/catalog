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

Energy and power values are stored in raw joules per tick (`× 60` = watts). `CARGO_TABLES` preserves DSP's proliferator bonus and penalty tables (`incTable`, `accTable`, `powerTable`), indexed by proliferator points `0..10` in `0.001` units. `TECH_CAPS` exposes maximum tech progression limits (such as max stack heights and station delivery caps).

## 2. Verbatim Game-Data Fidelity

- Localized names and category titles keep original game formatting, including leading/trailing whitespace, dashes (for example `" - Thruster"`), and hotkey suffixes (for example `"Transportation (6) "`). Cleaning or formatting strings for display is left to callers.
- Only fields required for static lookup and simulation are included. For example, `ToneProto` stores `englishName` only, and `SignalIconProto` stores `{ id, symbol, category, protoId }` without localized labels or icon descriptors.

## 3. Primary Lookups & Multi-Model Prefabs

All tables are deeply immutable at runtime. Primary ID lookups run in `O(1)` directly on frozen tables, while secondary lookups (`getPrefabByModelIndex`, `getRecipesByType`, `getBuildCategory`) lazily build their index once on first call and run in `O(1)` thereafter:

| Lookup | Input | Notes |
| --- | --- | --- |
| `getItem(id)` / `getItems()` | `ItemId` / `number` | Returns `ItemProto` for known `ItemId`, `ItemProto \| undefined` for arbitrary `number` (`name: LocalizedText`, `icon`, `stackSize`, `modelIndex`, etc.); `getItems()` returns all 175 items |
| `getPrefab(itemId)` / `getPrefabs()` | `PrefabItemId` / `number` | Returns primary `PrefabDesc` for known `PrefabItemId`, `PrefabDesc \| undefined` for arbitrary `number`; `getPrefabs()` returns all 61 prefabs |
| `getPrefabByModelIndex(modelIndex)` | `number` | Resolves any primary or alternate `modelIndex` (such as Splitter `38`, `39`, `40`) back to the owning primary `PrefabDesc`, or `undefined` if unknown; read variant-specific ports/colliders from `prefab.alternateModels` |
| `getRecipe(id)` / `getRecipes()` / `getRecipesByType(type)` | `RecipeId` / `number` · `RecipeType` / `number` | `getRecipe` returns `RecipeProto` for known `RecipeId` and `RecipeProto \| undefined` for arbitrary `number`; `getRecipes()` returns all 162 recipes; `getRecipesByType` returns a shared frozen array per `RecipeType` (empty frozen array for unknown or empty types such as `None`, `Exchange`, `PhotonStore`) |
| `getSignalIcon(id)` / `getSignalIcons()` | `SignalIconId` / `number` | Returns `SignalIconProto` for known `SignalIconId` and `SignalIconProto \| undefined` for arbitrary `number`; `getSignalIcons()` returns all 706 icons |
| `getTone(id)` / `getTones()` / `getPaletteColor(index)` | `ToneId` / `number` · `StandardPaletteColor` / `number` (`0..255`) | `getTone` returns `ToneProto` (`ToneProto \| undefined` for arbitrary `number`) and `getTones()` returns all 24 tones; `getPaletteColor` returns `string` for `StandardPaletteColor` and `string \| undefined` for arbitrary `number` |
| `getBuildCategory(id)` / `getBuildCategories()` | `1..9` / `number` | Returns `BuildCategory` for `1..9` and `BuildCategory \| undefined` for arbitrary `number`; `getBuildCategories()` returns all 9 categories |

### Multi-Model Prefab Lookup Semantics

For multi-model buildings such as `Splitter` (`modelIndex` `38`, `39`, `40`), `getPrefabByModelIndex(38)`, `getPrefabByModelIndex(39)`, and `getPrefabByModelIndex(40)` all return the same primary `Splitter` `PrefabDesc`, whose top-level `portPoses` and `buildColliders` belong to Layout A (`modelIndex: 38`).

Callers that need variant-specific geometry (ports, `hasBuildCollider`, `buildCollider`, colliders, `selectCenter`, `selectSize`, `lapJoint`, `cullingHeight`, `landPoints`) need to look up the matching entry in `prefab.alternateModels`:

```ts
const prefab = getPrefabByModelIndex(modelIndex);
const variant = prefab?.alternateModels.find((m) => m.modelIndex === modelIndex);
```

## 4. Collection & Lookup Invariants

- Every exported table, prototype record, array, and returned collection is deeply frozen at runtime so callers can share references safely without copying.
- `getItems()`, `getPrefabs()`, `getRecipes()`, `getRecipesByType(type)`, `getSignalIcons()`, and `getTones()` are sorted by ascending numeric ID (`itemId` for prefabs). `getBuildCategories()` is sorted by ascending `BuildCategory.order`.
- When multiple items share the same `modelIndex` (specifically `Accumulator` `2206` and `AccumulatorFull` `2207`, both referencing `modelIndex: 46`), `getPrefabByModelIndex(46)` resolves deterministically to the entry with the lowest `itemId` (`2206`).
- `OrbitalCollector` (`2105`) and `Foundation` (`1131`) are returned by `getItem()` / `getItems()` and appear in `getBuildCategories()`, but are excluded from `getPrefab()` / `getPrefabs()` because they are not ground-placed building prefabs. `PrefabStationSpec.isCollector` remains on the type to match the native schema.
- `PALETTE_COLORS` stores 256 uppercase 8-digit `RRGGBBAA` hex strings (not 6-digit RGB). Index `0` is `"FFFFFF00"` (fully transparent). `getPaletteColor(index)` rejects non-integers and indices outside `[0, 255]`.

## 5. Composable `PrefabDesc` Subsystems

Every `PrefabDesc` shares core placement geometry (`buildCollider`, `buildColliders`, `colliders`, `portPoses`, `slotPoses`, `addonAreaPoses`, `addonAreaColPoses`, `addonAreaSize`, `landPoints`, `waterPoints`, `lapJoint`, `multiLevel`, `dragBuild`, `alternateModels`) plus optional typed subsystem blocks present only when relevant:

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`.

`buildCollider` is the single bounding envelope collider, `buildColliders` holds exact multi-part placement colliders, and `colliders` includes all build plus physics/selection colliders. Check subsystem presence directly (e.g., `if (prefab.station) { ... }`) for narrow TypeScript typing without casting.

## 6. Native DSP Data Quirks

- `PrefabMinerSpec.type` uses native enum values `1 = Water`, `2 = Vein`, `3 = Oil`.
- `PrefabMinerSpec.period`, `PrefabInserterSpec.stt`, and `PrefabTurretSpec` timing fields (`rof`, `roundInterval`, `muzzleInterval`) are 10000-scaled native integers, not raw ticks.
- `PrefabLabSpec.researchSpeed` is `1` on both `MatrixLab` and `SelfEvolutionLab`; the 3× speedup of `SelfEvolutionLab` comes from `assembleSpeed` (`10000` vs `30000`).
- `PrefabDesc.alternateModels` on `Splitter` contains all three models `[38, 39, 40]`, including the primary model `38`.
- `addonAreaPoses`, `addonAreaColPoses`, and `addonAreaSize` cover belt-mounted addons with `addonType: 1` (including the 6 belt-fed combat turrets: `GaussTurret`, `ImplosionCannon`, `PlasmaTurret`, `MissileTurret`, `JammerTower`, and `SRPlasmaTurret`), plus `LogisticsDistributor` (`addonType: 2`). `waterPoints` also appear on `GeothermalPowerStation` for lava placement checks.

## 7. `SignalIconProto.protoId` Resolution by Category

`SignalIconProto.protoId` shares numeric ranges across different game namespaces, so always branch on `category` before resolving it:

| `category` | Target Namespace |
| --- | --- |
| `"Item"` | `getItem(protoId)` (`ItemId`) |
| `"Recipe"` | `getRecipe(protoId)` (`RecipeId`) |
| `"Signal"` / `"Vein"` / `"Tech"` | Native DSP signal, vein, or tech IDs (not in `@dspws/catalog`) |

In particular, `"Tech"` IDs overlap numerically with `ItemId` (for example, signal `41001` has `protoId: 1001`, which is a tech ID and not `ItemId.IronOre`).
