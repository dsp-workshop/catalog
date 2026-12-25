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

能量与功率按每 Tick 原始焦耳存储（`× 60` 即为瓦特 W）。`CARGO_TABLES` 保留原版增产剂加成与功耗表（`incTable`、`accTable`、`powerTable`），按增产点数 `0..10` 索引，单位为 `0.001`；`TECH_CAPS` 提供满级科技上限（如最大堆叠高度、物流站配送上限等）。

## 2. 原版数据保真

- 本地化名称与分类标题保留游戏原始文本格式，包括首尾空格、短横线（如 `" - Thruster"`）以及快捷键后缀（如 `"Transportation (6) "`）。展示时的清洗与排版由调用方负责。
- 只收录静态查表与建模所需的字段。例如 `ToneProto` 只存 `englishName`，`SignalIconProto` 只存 `{ id, symbol, category, protoId }`，不额外附带本地化名称或图标描述。

## 3. 主要查询接口与多形态模型

所有表在运行时深度不可变。主键查表直接对冻结表执行 `O(1)` 查询；二级索引（`getPrefabByModelIndex`、`getRecipesByType`、`getBuildCategory`）在首次查询时惰性构建，后续保持 `O(1)`：

| 查询函数 | 入参 | 说明 |
| --- | --- | --- |
| `getItem(id)` / `getItems()` | `ItemId` / `number` | 传入 `ItemId` 返回 `ItemProto`，传入任意 `number` 返回 `ItemProto \| undefined`；`getItems()` 返回全部 175 项 |
| `getPrefab(itemId)` / `getPrefabs()` | `PrefabItemId` / `number` | 传入 `PrefabItemId` 返回主 `PrefabDesc`，传入任意 `number` 返回 `PrefabDesc \| undefined`；`getPrefabs()` 返回全部 61 项 |
| `getPrefabByModelIndex(modelIndex)` | `number` | 按主模型或变体 `modelIndex`（如四向分流器 `38`、`39`、`40`）反查所属主 `PrefabDesc`，未知时返回 `undefined`；各变体专属的带口与碰撞体需从 `prefab.alternateModels` 读取 |
| `getRecipe(id)` / `getRecipes()` / `getRecipesByType(type)` | `RecipeId` / `number` · `RecipeType` / `number` | `getRecipe` 传入 `RecipeId` 返回 `RecipeProto`，传入任意 `number` 返回 `RecipeProto \| undefined`；`getRecipes()` 返回全部 162 项；`getRecipesByType` 返回按配方类型缓存的共享不可变数组（未知或无配方的类型如 `None`、`Exchange`、`PhotonStore` 返回共享空冻结数组） |
| `getSignalIcon(id)` / `getSignalIcons()` | `SignalIconId` / `number` | 传入 `SignalIconId` 返回 `SignalIconProto`，传入任意 `number` 返回 `SignalIconProto \| undefined`；`getSignalIcons()` 返回全部 706 项 |
| `getTone(id)` / `getTones()` / `getPaletteColor(index)` | `ToneId` / `number` · `StandardPaletteColor` / `number`（`0..255`） | `getTone` 返回 `ToneProto`（任意 `number` 返回 `ToneProto \| undefined`），`getTones()` 返回全部 24 种音色；`getPaletteColor` 传入 `StandardPaletteColor` 返回 `string`，传入任意 `number` 返回 `string \| undefined` |
| `getBuildCategory(id)` / `getBuildCategories()` | `1..9` / `number` | 传入 `1..9` 返回 `BuildCategory`，传入任意 `number` 返回 `BuildCategory \| undefined`；`getBuildCategories()` 返回全部 9 个分类 |

### 多模型预制体反查语义

对于 `Splitter`（`modelIndex` `38`、`39`、`40`）这类多模型建筑，`getPrefabByModelIndex(38)`、`getPrefabByModelIndex(39)` 和 `getPrefabByModelIndex(40)` 都返回同一个主 `Splitter` `PrefabDesc` 对象，其顶层 `portPoses` 与 `buildColliders` 对应布局 A（`modelIndex: 38`）。

如果需要某个变体的几何信息（端口、`hasBuildCollider`、`buildCollider`、碰撞体、`selectCenter`、`selectSize`、`lapJoint`、`cullingHeight`、`landPoints`），需要从 `prefab.alternateModels` 里按 `modelIndex` 查找：

```ts
const prefab = getPrefabByModelIndex(modelIndex);
const variant = prefab?.alternateModels.find((m) => m.modelIndex === modelIndex);
```

## 4. 集合与查询不变量

- 所有导出表、原型记录、数组和返回集合在运行时都已深度冻结，调用方可直接共享引用，无需自行拷贝。
- `getItems()`、`getPrefabs()`、`getRecipes()`、`getRecipesByType(type)`、`getSignalIcons()` 和 `getTones()` 按数字 ID 升序排列（预制体按 `itemId`）；`getBuildCategories()` 按 `BuildCategory.order` 升序排列。
- 当多个物品共用同一个 `modelIndex` 时（目前是 `Accumulator` `2206` 与 `AccumulatorFull` `2207` 共用 `modelIndex: 46`），`getPrefabByModelIndex(46)` 固定返回 `itemId` 较小的 `2206`。
- `OrbitalCollector`（`2105`）和 `Foundation`（`1131`）可经 `getItem()` / `getItems()` 查到并出现在 `getBuildCategories()` 中，但它们不是地面蓝图建筑，因此不在 `getPrefab()` / `getPrefabs()` 中；类型定义上的 `PrefabStationSpec.isCollector` 仍按原生字段保留。
- `PALETTE_COLORS` 存的是 256 个大写 8 位 `RRGGBBAA` 十六进制字符串（不是 6 位 RGB）。索引 `0` 为 `"FFFFFF00"`（全透明）。`getPaletteColor(index)` 会拒绝非整数以及 `[0, 255]` 之外的索引。

## 5. 可组合的 `PrefabDesc` 子系统

所有 `PrefabDesc` 共用基础摆放几何（`buildCollider`、`buildColliders`、`colliders`、`portPoses`、`slotPoses`、`addonAreaPoses`、`addonAreaColPoses`、`addonAreaSize`、`landPoints`、`waterPoints`、`lapJoint`、`multiLevel`、`dragBuild`、`alternateModels`），并按建筑功能按需挂载强类型子系统字段：

`power` · `belt` · `inserter` · `assembler` · `lab` · `fractionator` · `monitor` · `storage` · `tank` · `dispenser` · `station` · `miner` · `ejector` · `silo` · `turret` · `beacon` · `fieldGenerator` · `battleBase` · `marker`。

`buildCollider` 是单个外包络碰撞体，`buildColliders` 是用于摆放检测的精确多部件碰撞体集合，`colliders` 则包含摆放、物理和选中在内的全部碰撞体。用 `if (prefab.station)` 之类的方式判空即可收窄类型，无需断言。

## 6. 原生数据细节

- `PrefabMinerSpec.type` 使用原生枚举值：`1 = Water`（抽水）、`2 = Vein`（矿脉）、`3 = Oil`（原油）。
- `PrefabMinerSpec.period`、`PrefabInserterSpec.stt` 以及 `PrefabTurretSpec` 时间字段（`rof`、`roundInterval`、`muzzleInterval`）都是放大 10000 倍的原生整数，不是原始 tick 数。
- `PrefabLabSpec.researchSpeed` 在 `MatrixLab` 与 `SelfEvolutionLab` 上都是 `1`；自演化研究站的 3 倍加速来自 `assembleSpeed`（分别为 `10000` 和 `30000`）。
- `Splitter` 的 `PrefabDesc.alternateModels` 包含全部 3 个模型 `[38, 39, 40]`，其中也包括主模型 `38` 本身。
- `addonAreaPoses`、`addonAreaColPoses` 和 `addonAreaSize` 覆盖所有 `addonType: 1` 的传送带附加建筑（含 6 种带供弹战斗炮塔：`GaussTurret`、`ImplosionCannon`、`PlasmaTurret`、`MissileTurret`、`JammerTower` 和 `SRPlasmaTurret`），以及 `LogisticsDistributor`（`addonType: 2`）；`GeothermalPowerStation` 也填了 `waterPoints`，用于岩浆判定。

## 7. `SignalIconProto.protoId` 按类别解析规则

`SignalIconProto.protoId` 在不同类别下共用相同数值区间，使用前务必先判断 `category`：

| `category` | 对应命名空间 |
| --- | --- |
| `"Item"` | `getItem(protoId)`（`ItemId`） |
| `"Recipe"` | `getRecipe(protoId)`（`RecipeId`） |
| `"Signal"` / `"Vein"` / `"Tech"` | 原版信号 / 矿脉 / 科技 ID（不在 `@dspws/catalog` 范围内） |

注意 `"Tech"` 数值会与 `ItemId` 重叠（例如信号 `41001` 的 `protoId` 为 `1001`，对应科技 ID 而非铁矿 `ItemId.IronOre`）。
