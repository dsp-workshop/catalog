# 目录数据模型与原生游戏单位说明

[English](./data-model.md) | 简体中文

`@dspws/catalog` 以**游戏原版单位与坐标系**完整保留《戴森球计划》（`GAME_VERSION = "0.10.35.29659"`）的静态原型数据，不做有损预换算。

## 1. 坐标系与单位约定

- **空间坐标**：Unity 左手 **Y 轴朝上**局部米制坐标（`Vector3 { x, y, z }`、`Quaternion { x, y, z, w }`）。
  - `GRID_METRES = 1.2566370614359172`（`SURFACE_RADIUS = 200` 米星球上的赤道单格弧长，`2π × 200 / 1000`）。
  - `LAYER_METRES = 1.3333333333333333`（每层传送带/堆叠高度）。
- **时间单位**：游戏逻辑以 **60 Tick/秒** 运行。
  - 配方耗时 `timeSpend` 单位为 Tick（`60` Tick = `1.0` 秒）。
  - 制造速度 `assembler.speed` 采用游戏定点数 `10000` = `1.0×`（例如 `7500` = `0.75×`，`15000` = `1.5×`）。
- **能量与功率**：按每 Tick 原始焦耳存储（`× 60` 即为瓦特 W）。
- **运载与科技表**：
  - `CARGO_TABLES` 保留原版 `0.001` 缩放的整数运载速率表。
  - `TECH_CAPS` 暴露各科技满级上限（如最大堆叠高度、物流站配送上限等）。

## 2. 主要查询接口与多形态模型

所有表在模块加载时深度冻结（`Object.freeze`），并通过预建索引提供 `O(1)` 查询：

| 查询函数 | 入参 | 说明 |
| --- | --- | --- |
| `getItem(id)` | `ItemId` / `number` | 返回 `ItemProto`（中英双语名、图标、堆叠上限、默认模型索引等） |
| `getPrefab(itemId)` | `PrefabItemId` / `number` | 返回建筑主 `PrefabDesc` |
| `getPrefabByModelIndex(modelIndex)` | `number` | 按模型索引解析**多形态建筑变体**（例如四向分流器 A/B/C 三种形态对应 `modelIndex` `38`、`39`、`40`，各自的带口与碰撞体不同） |
| `getRecipe(id)` / `getRecipesByType(type)` | `RecipeId` / `RecipeType` | `getRecipesByType` 返回按配方类型预建的共享冻结数组 |
| `getSignalIcon(id)` | `SignalIconId` / `number` | 返回信号图标原型及分类（`signal`、`item`、`recipe`、`vein`、`tech`） |
| `getTone(id)` / `getPaletteColor(index)` | `ToneId` / `0..255` | 24 种警报音色与 256 色原生调色板（含 `STANDARD_PALETTE_INDICES`） |
| `getBuildCategory(id)` | `1..9` | 9 个建造分类及有序子栏位 |

## 3. 可组合的 `PrefabDesc` 子系统

所有 `PrefabDesc` 共用基础摆放几何（`buildColliders`、`ports`、`slots`、`addonAreaPos/Size`、`landPoints`、`waterPoints`、`lapJoint`、`multiLevel`、`dragBuild`、`alternateModels`），并按建筑功能按需挂载强类型子系统字段：

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`。

直接通过 `if (prefab.station)` 等属性判空即可获得精确类型收窄，无需类型断言。
