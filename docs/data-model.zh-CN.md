# 目录数据模型、不变量与原生游戏单位说明

[English](./data-model.md) | 简体中文

`@dspws/catalog` 以游戏原版单位、坐标系与原始文本格式保留《戴森球计划》（`GAME_VERSION = "0.10.35.29659"`）的静态原型数据，不做有损预换算。

## 1. 坐标系与单位约定

空间坐标采用 Unity 左手 Y 轴朝上局部米制坐标（`Vector3 { x, y, z }`、`Quaternion { x, y, z, w }`）：

- `SURFACE_RADIUS = Math.fround(200.2)`（星球表面建造半径，Unity `float32` 米制）。
- `GRID_METRES = Math.fround(200.2 * ((2 * Math.PI) / 1000))`（约 `1.257893681526184`，赤道 1,000 格的单格弧长）。
- `LAYER_METRES = Math.fround(4 / 3)`（约 `1.3333333730697632`，每层传送带或堆叠高度）。

游戏逻辑以 60 Tick/秒运行：

- 配方耗时 `timeSpend` 单位为 Tick（`60` Tick = `1.0` 秒）。
- 制造速度 `assembler.speed` 采用游戏定点数 `10000` = `1.0×`（例如 `7500` = `0.75×`，`15000` = `1.5×`）。

能量与功率按每 Tick 原始焦耳存储（`× 60` 即为瓦特 W）。`CARGO_TABLES` 保留原版 `0.001` 缩放的整数运载速率表；`TECH_CAPS` 提供满级科技上限（如最大堆叠高度、物流站配送上限等）。

## 2. 原版数据保真

- 本地化名称与分类标题保留游戏原始文本格式，包括首尾空格、短横线（如 `" - Thruster"`）以及快捷键后缀（如 `"Transportation (6) "`）。展示时的清洗与排版由调用方负责。
- 只收录静态查表与建模所需的字段。例如 `ToneProto` 只存 `englishName`，`SignalIconProto` 只存 `{ id, symbol, category, protoId }`，不额外附带本地化名称或图标描述。

## 3. 主要查询接口与多形态模型

所有表在运行时深度不可变，查询复杂度均为 `O(1)`：

| 查询函数 | 入参 | 说明 |
| --- | --- | --- |
| `getItem(id)` | `ItemId` / `number` | 返回 `ItemProto`（中英双语名 `LocalizedText`、图标、堆叠上限、`modelIndex` 等） |
| `getPrefab(itemId)` | `PrefabItemId` / `number` | 返回建筑主 `PrefabDesc` |
| `getPrefabByModelIndex(modelIndex)` | `number` | 按主模型或变体 `modelIndex`（如四向分流器 `38`、`39`、`40`）反查所属主 `PrefabDesc`；各变体专属的带口与碰撞体需从 `prefab.alternateModels` 读取 |
| `getRecipe(id)` / `getRecipesByType(type)` | `RecipeId` / `number` · `RecipeType` / `number` | `getRecipesByType` 返回按配方类型预建的共享不可变数组（未知数字类型返回共享空冻结数组） |
| `getSignalIcon(id)` | `SignalIconId` / `number` | 返回 `SignalIconProto` 及 `SignalIconCategory` 分类（`"Signal" \| "Item" \| "Vein" \| "Recipe" \| "Tech"`） |
| `getTone(id)` / `getPaletteColor(index)` | `ToneId` / `number` · `StandardPaletteColor` / `number`（`0..255`） | 24 种警报音色与 256 色 8 位 RGBA 十六进制调色板（传入 `StandardPaletteColor` 返回非空 `string`，含 `STANDARD_PALETTE_INDICES`） |
| `getBuildCategory(id)` | `1..9` / `number` | 9 个建造分类及有序子栏位（传入已知分类 ID `1..9` 返回非空 `BuildCategory`） |

### 多模型预制体反查语义

对于 `Splitter`（`modelIndex` `38`、`39`、`40`）这类多模型建筑，`getPrefabByModelIndex(38)`、`getPrefabByModelIndex(39)` 和 `getPrefabByModelIndex(40)` 都返回同一个主 `Splitter` `PrefabDesc` 对象，其顶层 `portPoses` 与 `buildColliders` 对应布局 A（`modelIndex: 38`）。

如果需要某个变体的几何信息（端口、碰撞体、`lapJoint`、`cullingHeight`、`landPoints`），需要从 `prefab.alternateModels` 里按 `modelIndex` 查找：

```ts
const prefab = getPrefabByModelIndex(modelIndex);
const variant = prefab?.alternateModels.find((m) => m.modelIndex === modelIndex);
```

## 4. 集合与查询不变量

- 所有导出表、原型记录、数组和返回集合在运行时都已深度冻结，调用方可直接共享引用，无需自行拷贝。
- `getItems()`、`getPrefabs()`、`getRecipes()`、`getRecipesByType(type)`、`getSignalIcons()` 和 `getTones()` 按数字 ID 升序排列（预制体按 `itemId`）；`getBuildCategories()` 按 `BuildCategory.order` 升序排列。
- 当多个物品共用同一个 `modelIndex` 时（目前是 `Accumulator` `2206` 与 `AccumulatorFull` `2207` 共用 `modelIndex: 46`），`getPrefabByModelIndex(46)` 固定返回 `itemId` 较小的 `2206`。
- `OrbitalCollector`（`2105`）和 `Foundation`（`1131`）收在 `ITEMS` 与 `BUILD_CATEGORIES` 中，但它们不是地面蓝图建筑，因此不在 `PREFABS` 表里；类型定义上的 `PrefabStationSpec.isCollector` 仍按原生字段保留。
- `PALETTE_COLORS` 存的是 256 个大写 8 位 `RRGGBBAA` 十六进制字符串（不是 6 位 RGB）。索引 `0` 为 `"FFFFFF00"`（全透明）。`getPaletteColor(index)` 会拒绝非整数以及 `[0, 255]` 之外的索引。

## 5. 可组合的 `PrefabDesc` 子系统

所有 `PrefabDesc` 共用基础摆放几何（`buildColliders`、`portPoses`、`slotPoses`、`addonAreaPoses`、`addonAreaColPoses`、`addonAreaSize`、`landPoints`、`waterPoints`、`lapJoint`、`multiLevel`、`dragBuild`、`alternateModels`），并按建筑功能按需挂载强类型子系统字段：

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`。

用 `if (prefab.station)` 之类的方式判空即可收窄类型，无需断言。

## 6. 原生数据细节

- `PrefabMinerSpec.type` 使用原生枚举值：`1 = Water`（抽水）、`2 = Vein`（矿脉）、`3 = Oil`（原油）。
- `PrefabMinerSpec.period`、`PrefabInserterSpec.stt` 以及 `PrefabTurretSpec` 时间字段（`rof`、`roundInterval`、`muzzleInterval`）都是放大 10000 倍的原生整数，不是原始 tick 数。
- `PrefabLabSpec.researchSpeed` 在 `MatrixLab` 与 `SelfEvolutionLab` 上都是 `1`；自演化研究站的 3 倍加速来自 `assembleSpeed`（分别为 `10000` 和 `30000`）。
- `Splitter` 的 `PrefabDesc.alternateModels` 包含全部 3 个模型 `[38, 39, 40]`，其中也包括主模型 `38` 本身。
- 除传送带附加建筑外，`LogisticsDistributor`（`addonType: 2`）也填了 `addonAreaPoses`、`addonAreaColPoses` 和 `addonAreaSize`；`GeothermalPowerStation` 也填了 `waterPoints`，用于岩浆判定。
