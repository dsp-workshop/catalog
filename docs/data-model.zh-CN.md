# 目录数据模型、不变量与原生游戏单位说明

[English](./data-model.md) | 简体中文

`@dspws/catalog` 以**游戏原版单位、坐标系与原始文本格式**完整保留《戴森球计划》（`GAME_VERSION = "0.10.35.29659"`）的静态原型数据，不做有损预换算。

## 1. 坐标系与单位约定

- **空间坐标**：Unity 左手 **Y 轴朝上**局部米制坐标（`Vector3 { x, y, z }`、`Quaternion { x, y, z, w }`）。
  - `SURFACE_RADIUS = Math.fround(200.2)`（星球表面建造半径，Unity `float32` 米制）。
  - `GRID_METRES = Math.fround(200.2 * ((2 * Math.PI) / 1000))`（约 `1.257893681526184`，赤道 1,000 格的单格弧长）。
  - `LAYER_METRES = Math.fround(4 / 3)`（约 `1.3333333730697632`，每层传送带/堆叠高度）。
- **时间单位**：游戏逻辑以 **60 Tick/秒** 运行。
  - 配方耗时 `timeSpend` 单位为 Tick（`60` Tick = `1.0` 秒）。
  - 制造速度 `assembler.speed` 采用游戏定点数 `10000` = `1.0×`（例如 `7500` = `0.75×`，`15000` = `1.5×`）。
- **能量与功率**：按每 Tick 原始焦耳存储（`× 60` 即为瓦特 W）。
- **运载与科技表**：
  - `CARGO_TABLES` 保留原版 `0.001` 缩放的整数运载速率表。
  - `TECH_CAPS` 暴露各科技满级上限（如最大堆叠高度、物流站配送上限等）。

## 2. 原样忠实于游戏数据

- **原样保留游戏文本**：本地化名称与分类标题保留游戏原始格式，包括前导/尾随空格、短横线（例如 `" - Thruster"`）以及快捷键后缀（例如 `"Transportation (6) "`）。面向展示的文本清洗与排版归属下游负责。
- **按需最小字段**：仅保留静态查表与建模所需字段。例如 `ToneProto` 仅存 `englishName`，`SignalIconProto` 仅存 `{ id, symbol, category, protoId }`，不额外附带本地化名称或图标描述。

## 3. 主要查询接口与多形态模型

所有表在运行时深度不可变，并提供 `O(1)` 查询：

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

`getPrefabByModelIndex(modelIndex)` 将任意主或副 `modelIndex` 映射回其**归属的主 `PrefabDesc`**：

- 对于多模型建筑如 `Splitter`（`modelIndex` `38`、`39`、`40`），调用 `getPrefabByModelIndex(38)`、`getPrefabByModelIndex(39)`、`getPrefabByModelIndex(40)` 均返回**同一个主 `Splitter` `PrefabDesc` 对象**，其顶层 `portPoses` 与 `buildColliders` 属于布局 A（`modelIndex: 38`）。
- 调用方如需特定变体的几何信息（端口、碰撞体、`lapJoint`、`cullingHeight`、`landPoints`），**必须**从 `prefab.alternateModels` 中按 `modelIndex` 查找：

```ts
const prefab = getPrefabByModelIndex(modelIndex);
const variant = prefab?.alternateModels.find((m) => m.modelIndex === modelIndex);
```

## 4. 集合与查询不变量

- **深度不可变**：所有导出表、原型记录、数组及返回集合在运行时深度冻结，调用方可直接共享引用而无需防御性拷贝。
- **确定性顺序**：`getItems()`、`getPrefabs()`、`getRecipes()`、`getRecipesByType(type)`、`getSignalIcons()` 与 `getTones()` 按数字 ID 升序排列（预制体按 `itemId`）；`getBuildCategories()` 按 `BuildCategory.order` 升序排列。
- **共享 `modelIndex` 裁决规则**：当多个物品共享同一个 `modelIndex` 时——具体为 `Accumulator`（`2206`）与 `AccumulatorFull`（`2207`）共享 `modelIndex: 46`——`getPrefabByModelIndex(46)` 确定性地解析为 `itemId` 较小的一方（`2206`）。
- **仅含地面建筑的 `PREFABS` 表**：`OrbitalCollector`（`2105`）与 `Foundation`（`1131`）存在于 `ITEMS` 和 `BUILD_CATEGORIES` 中，但因不属于地面蓝图建筑而刻意不包含在 `PREFABS` 中；`PrefabStationSpec.isCollector` 仍保留在类型中以忠实对齐原生结构。
- **8 位 RGBA 调色板**：`PALETTE_COLORS` 存储 256 个大写 8 位 `RRGGBBAA` 十六进制字符串（而非 6 位 RGB）。索引 `0` 为 `"FFFFFF00"`（全透明）。`getPaletteColor(index)` 明确拒绝非整数及 `[0, 255]` 之外的越界索引。

## 5. 可组合的 `PrefabDesc` 子系统

所有 `PrefabDesc` 共用基础摆放几何（`buildColliders`、`portPoses`、`slotPoses`、`addonAreaPoses`、`addonAreaColPoses`、`addonAreaSize`、`landPoints`、`waterPoints`、`lapJoint`、`multiLevel`、`dragBuild`、`alternateModels`），并按建筑功能按需挂载强类型子系统字段：

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`。

直接通过 `if (prefab.station)` 等属性判空即可获得精确类型收窄，无需类型断言。

## 6. 游戏原生数据怪癖

- **采矿机类型**：`PrefabMinerSpec.type` 使用原生枚举值：`1 = Water`（抽水）、`2 = Vein`（矿脉）、`3 = Oil`（原油）。
- **10000 倍缩放时间字段**：`PrefabMinerSpec.period`、`PrefabInserterSpec.stt` 以及 `PrefabTurretSpec` 时间字段（`rof`、`roundInterval`、`muzzleInterval`）均为 10000 倍缩放的原生整数，而非原始 tick 数。
- **研究站速度缩放**：`PrefabLabSpec.researchSpeed` 在 `MatrixLab` 与 `SelfEvolutionLab` 上均为 `1`；自演化研究站的 3 倍加速来自 `assembleSpeed`（`10000` 对比 `30000`）。
- **包含主模型的 `alternateModels`**：`Splitter` 的 `PrefabDesc.alternateModels` 包含全部 3 个模型 `[38, 39, 40]`，包括主模型 `38` 本身。
- **复用的放置辅助数组**：除传送带附加建筑外，`LogisticsDistributor`（`addonType: 2`）同样填充了 `addonAreaPoses`、`addonAreaColPoses` 与 `addonAreaSize`；`GeothermalPowerStation` 同样填充了 `waterPoints` 用于岩浆判定。
