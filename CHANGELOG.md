# Changelog

All notable changes to `@dspws/catalog` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-28

### Added

- Added variant collider specifications for alternate Splitter layouts and complete JSDoc across public contracts.

### Changed

- Converted internal lookup tables to lazy tree-shakable indices.
- Switched npm release workflow to OIDC Trusted Publishing and automated GitHub Release creation.

## [0.1.0] - 2026-12-16

### Added

- Zero-dependency frozen static game catalog aligned with Dyson Sphere Program `0.10.35.29659`.
- Complete native datasets in game units (Unity Y-up metres, 60 Hz ticks, raw energy per tick):
  - `175` items (`ItemId`, `PrefabItemId`, upgrade-chain item unions, `getItem`, `getItems`).
  - `61` building prefabs (`PrefabDesc` with colliders, ports, slots, addon areas, land/water points, stacking joints, alternate splitter models, and subsystem descriptors, via `getPrefab`, `getPrefabByModelIndex`, `getPrefabs`).
  - `162` recipes (`RecipeId`, `RecipeType`, facility-scoped recipe unions including `FractionatorRecipeId`, `getRecipe`, `getRecipes`, `getRecipesByType` accepting `RecipeType | number`).
  - `706` signal icons (`SignalIconId`, `SignalIconCategory`, `getSignalIcon`, `getSignalIcons`).
  - `24` speaker tones, `256` palette colors, and `9` build menu categories (`ToneId`, `StandardPaletteColor`, `PALETTE_COLORS`, `STANDARD_PALETTE_INDICES`, `getTone`, `getTones`, `getPaletteColor`, `getBuildCategory`, `getBuildCategories`, with non-nullable overloads for `StandardPaletteColor` and category IDs `1..9`).
  - Game constants and progression tables (`GAME_VERSION`, `GRID_METRES`, `LAYER_METRES`, `SURFACE_RADIUS`, `TECH_CAPS`, `CARGO_TABLES`).
- Strict bidirectional API spec verification (`spec/index.d.ts`).
