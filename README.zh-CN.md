# `@dspws/catalog`

[English](./README.md) | 简体中文

零依赖、纯 ES2024 TypeScript 实现的《戴森球计划》（Dyson Sphere Program）原生静态游戏目录库，涵盖物品、建筑预制体、配方、信号图标、警报音色、256 色调色板与建造栏数据。

属于 [戴森工坊（DSP Workshop）](https://dspws.net) 开源生态（[`@dspws/blueprint`](https://github.com/dsp-workshop/blueprint) · [`@dspws/catalog`](https://github.com/dsp-workshop/catalog) · [`@dspws/core`](https://github.com/dsp-workshop/core)）。

## 收录数据

全部数据严格对齐《戴森球计划》 **`0.10.35.29659`**，运行时深度冻结（不可变），并保持游戏原版单位与坐标系（Unity Y 轴朝上、米制、60 Hz Tick、每 Tick 原始能量）：

- **物品（`175` 项）**：`ItemId`、`PrefabItemId`、同族升级链物品联合类型（`ConveyorBeltItemId`、`SorterItemId`、`AssemblingMachineItemId`、`SmelterItemId`、`ChemicalPlantItemId`、`LabItemId`、`GroundCombatDroneItemId`）、`getItem(id)`、`getItems()`。
- **建筑预制体（`61` 项）**：原生 `PrefabDesc`，包含碰撞体（`buildColliders`）、带口（`portPoses`）、分拣器槽位（`slotPoses`）、附属挂接区（`addonAreaPoses`、`addonAreaColPoses`、`addonAreaSize`）、陆地/水域检测点、堆叠接口、四向分流器多形态模型（`38`–`40`，见 `alternateModels`）、拖拽连铺参数以及按功能拆分的强类型子系统描述（`power`、`belt`、`inserter`、`assembler`、`lab`、`fractionator`、`monitor`、`storage`、`tank`、`dispenser`、`station`、`miner`、`ejector`、`silo`、`turret`、`beacon`、`fieldGenerator`、`battleBase`、`marker`），提供 `getPrefab(itemId)`、`getPrefabByModelIndex(modelIndex)`、`getPrefabs()`。
- **配方（`162` 项）**：`RecipeType`、`RecipeId`、按制造设施收窄的配方联合类型（`AssemblingMachineRecipeId`、`SmelterRecipeId`、`ChemicalPlantRecipeId`、`OilRefineryRecipeId`、`MiniatureParticleColliderRecipeId`、`FractionatorRecipeId`、`LabRecipeId`）、`getRecipe(id)`、`getRecipes()`、`getRecipesByType(type)`。
- **信号图标（`706` 项）**：`SignalIconId`、`SignalIconCategory`、`getSignalIcon(id)`、`getSignalIcons()`。
- **外观数据（`24` 种音色、`256` 色调色板）**：`ToneId`、`StandardPaletteColor`、`PALETTE_COLORS`、`STANDARD_PALETTE_INDICES`、`getTone(id)`、`getTones()`、`getPaletteColor(index)`。
- **建造栏（`9` 个分类）**：`getBuildCategory(id)`、`getBuildCategories()`。
- **全局常量与科技上限表**：`GAME_VERSION`、`GRID_METRES`、`LAYER_METRES`、`SURFACE_RADIUS`、`TECH_CAPS`、`CARGO_TABLES`。

## 安装

```bash
pnpm add @dspws/catalog
```

## 快速开始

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

console.log("对齐游戏版本：", GAME_VERSION);

const smelterItem = getItem(ItemId.ArcSmelter);
const smelterPrefab = getPrefab(ItemId.ArcSmelter);
const splitter = getPrefabByModelIndex(39);
const splitterLayoutB = splitter?.alternateModels.find((m) => m.modelIndex === 39);
const ironRecipe = getRecipe(RecipeId.IronIngot);
const smeltRecipes = getRecipesByType(RecipeType.Smelt);
const categories = getBuildCategories();
```

## 设计保证

- **零运行时依赖**：在 `"types": []` 下使用纯 ES2024 编译，Node.js（`>=22`）、浏览器与 Web Worker 完全一致。
- **运行时深度不可变**：所有导出的数组与记录均经过深度冻结，下游可直接共享引用而无需防御性拷贝。
- **`O(1)` 索引查询**：全部 `get*` 查找函数均基于预建 `Map` 或数组表实现。
- **严格 API 契约**：公开导出与 [spec/index.d.ts](./spec/index.d.ts) 双向校验一致。

## 详细文档与 Agent Skill

- [数据模型、不变量与原生游戏单位说明](./docs/data-model.zh-CN.md)：Unity Y-up 坐标、60 Hz Tick、能量与货速换算、原版数据保真原则、`PrefabDesc` 子系统、多形态模型反查语义、不变量与原生数据细节。
- [AI Agent Skill（`SKILL.md`）](./skills/dspws-catalog/SKILL.md)：供 AI 编程助手快速正确查询 `@dspws/catalog` 的精炼指南（可通过 `npx skills add dsp-workshop/catalog` 安装）。

## 开发与校验

```bash
pnpm install
pnpm build
pnpm check
```

`pnpm check` 依次执行 TypeScript 类型检查、Biome 格式与代码规范检查、公开 API 契约门禁（`check:spec`）与 Vitest 测试套件。

## 开源协议与免责声明

本项目基于 [MIT License](./LICENSE) 开源（`Copyright (c) 2026 dsp-workshop`）。

本项目为独立第三方工具库，《戴森球计划》名称及相关游戏数据定义归柚子猫工作室（Youthcat Studio）所有。
