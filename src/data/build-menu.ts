/**
 * Auto-generated from Dyson Sphere Program static game data — do not edit by hand.
 *
 * Static catalog of native build-bar categories (`BUILD_CATEGORIES`, tabs `1..9`) and their
 * hotkey item slots.
 *
 * Invariants:
 * - `/*#__PURE__*\/` annotations on `freezeDeep` (paired with `"sideEffects": false`) are
 *   required so bundlers can tree-shake unused tables.
 * - Ordered by `BuildCategory.order` with unique integer `id` values (`1..9`), lazily indexed
 *   into an O(1) lookup map on first query in `src/index.ts`.
 */

import type { BuildCategory } from "../contracts.js";
import { freezeDeep } from "../freeze.js";

export const BUILD_CATEGORIES: readonly BuildCategory[] = /*#__PURE__*/ freezeDeep([
  {
    id: 1,
    order: 1,
    name: {
      zh: "电力 (1)",
      en: "Power (1)",
      key: "电力类",
    },
    icon: {
      reference: "ui/build-menu/category/1",
      resourcesPath: null,
      spriteName: "elect-icon-256",
      width: 256,
      height: 256,
      textureWidth: 256,
      textureHeight: 256,
    },
    slots: [
      {
        slot: 1,
        itemId: 2201,
      },
      {
        slot: 2,
        itemId: 2202,
      },
      {
        slot: 3,
        itemId: 2212,
      },
      {
        slot: 4,
        itemId: 2203,
      },
      {
        slot: 5,
        itemId: 2204,
      },
      {
        slot: 6,
        itemId: 2205,
      },
      {
        slot: 7,
        itemId: 2213,
      },
      {
        slot: 8,
        itemId: 2211,
      },
      {
        slot: 9,
        itemId: 2206,
      },
    ],
  },
  {
    id: 2,
    order: 2,
    name: {
      zh: "采集 (2)",
      en: "Collecting (2)",
      key: "采集类",
    },
    icon: {
      reference: "ui/build-menu/category/2",
      resourcesPath: null,
      spriteName: "mining-icon",
      width: 256,
      height: 256,
      textureWidth: 256,
      textureHeight: 256,
    },
    slots: [
      {
        slot: 1,
        itemId: 2301,
      },
      {
        slot: 2,
        itemId: 2316,
      },
      {
        slot: 3,
        itemId: 2306,
      },
      {
        slot: 4,
        itemId: 2307,
      },
    ],
  },
  {
    id: 3,
    order: 3,
    name: {
      zh: "物流 (3)",
      en: "Logistics (3)",
      key: "运输类",
    },
    icon: {
      reference: "ui/build-menu/category/3",
      resourcesPath: null,
      spriteName: "traffic-icon",
      width: 128,
      height: 128,
      textureWidth: 128,
      textureHeight: 128,
    },
    slots: [
      {
        slot: 1,
        itemId: 2001,
      },
      {
        slot: 2,
        itemId: 2002,
      },
      {
        slot: 3,
        itemId: 2003,
      },
      {
        slot: 4,
        itemId: 2011,
      },
      {
        slot: 5,
        itemId: 2012,
      },
      {
        slot: 6,
        itemId: 2013,
      },
      {
        slot: 7,
        itemId: 2014,
      },
      {
        slot: 8,
        itemId: 2020,
      },
      {
        slot: 9,
        itemId: 2030,
      },
      {
        slot: 10,
        itemId: 2313,
      },
    ],
  },
  {
    id: 4,
    order: 4,
    name: {
      zh: "仓储 (4)",
      en: "Storage (4)",
      key: "仓储类",
    },
    icon: {
      reference: "ui/build-menu/category/4",
      resourcesPath: null,
      spriteName: "storage-icon",
      width: 128,
      height: 128,
      textureWidth: 128,
      textureHeight: 128,
    },
    slots: [
      {
        slot: 1,
        itemId: 2101,
      },
      {
        slot: 2,
        itemId: 2102,
      },
      {
        slot: 3,
        itemId: 2106,
      },
    ],
  },
  {
    id: 5,
    order: 5,
    name: {
      zh: "生产 (5)",
      en: "Production (5)",
      key: "生产类",
    },
    icon: {
      reference: "ui/build-menu/category/5",
      resourcesPath: null,
      spriteName: "factory-icon",
      width: 128,
      height: 128,
      textureWidth: 128,
      textureHeight: 128,
    },
    slots: [
      {
        slot: 1,
        itemId: 2302,
      },
      {
        slot: 2,
        itemId: 2315,
      },
      {
        slot: 3,
        itemId: 2303,
      },
      {
        slot: 4,
        itemId: 2304,
      },
      {
        slot: 5,
        itemId: 2305,
      },
      {
        slot: 6,
        itemId: 2308,
      },
      {
        slot: 7,
        itemId: 2314,
      },
      {
        slot: 8,
        itemId: 2309,
      },
      {
        slot: 9,
        itemId: 2317,
      },
      {
        slot: 10,
        itemId: 2310,
      },
    ],
  },
  {
    id: 6,
    order: 6,
    name: {
      zh: "运输 (6)",
      en: "Transportation (6) ",
      key: "物流类",
    },
    icon: {
      reference: "ui/build-menu/category/6",
      resourcesPath: null,
      spriteName: "transport-icon",
      width: 128,
      height: 128,
      textureWidth: 128,
      textureHeight: 128,
    },
    slots: [
      {
        slot: 1,
        itemId: 2107,
      },
      {
        slot: 2,
        itemId: 2040,
      },
      {
        slot: 3,
        itemId: 2103,
      },
      {
        slot: 4,
        itemId: 2104,
      },
      {
        slot: 5,
        itemId: 2105,
      },
      {
        slot: 6,
        itemId: 2209,
      },
    ],
  },
  {
    id: 7,
    order: 7,
    name: {
      zh: "防御 (7)",
      en: "Defence (7)",
      key: "研究类",
    },
    icon: {
      reference: "ui/build-menu/category/7",
      resourcesPath: null,
      spriteName: "defend-icon",
      width: 128,
      height: 128,
      textureWidth: 128,
      textureHeight: 128,
    },
    slots: [
      {
        slot: 1,
        itemId: 3001,
      },
      {
        slot: 2,
        itemId: 3005,
      },
      {
        slot: 3,
        itemId: 3003,
      },
      {
        slot: 4,
        itemId: 3002,
      },
      {
        slot: 5,
        itemId: 3004,
      },
      {
        slot: 6,
        itemId: 3010,
      },
      {
        slot: 7,
        itemId: 3009,
      },
      {
        slot: 8,
        itemId: 3006,
      },
      {
        slot: 9,
        itemId: 3007,
      },
      {
        slot: 10,
        itemId: 3008,
      },
    ],
  },
  {
    id: 8,
    order: 8,
    name: {
      zh: "COSMO (8)",
      en: "COSMO (8)",
      key: "戴森球类",
    },
    icon: {
      reference: "ui/build-menu/category/8",
      resourcesPath: null,
      spriteName: "dsp-icon",
      width: 256,
      height: 256,
      textureWidth: 256,
      textureHeight: 256,
    },
    slots: [
      {
        slot: 1,
        itemId: 2901,
      },
      {
        slot: 2,
        itemId: 2311,
      },
      {
        slot: 3,
        itemId: 2208,
      },
      {
        slot: 4,
        itemId: 2312,
      },
      {
        slot: 5,
        itemId: 2210,
      },
      {
        slot: 6,
        itemId: 2902,
      },
      {
        slot: 7,
        itemId: 2319,
      },
      {
        slot: 8,
        itemId: 2318,
      },
    ],
  },
  {
    id: 9,
    order: 9,
    name: {
      zh: "环境改造 (9)",
      en: "Environment Modification (9)",
      key: "环改类",
    },
    icon: {
      reference: "ui/build-menu/category/9",
      resourcesPath: null,
      spriteName: "wall-icon",
      width: 128,
      height: 128,
      textureWidth: 128,
      textureHeight: 128,
    },
    slots: [
      {
        slot: 1,
        itemId: 1131,
      },
      {
        slot: 2,
        itemId: 2401,
      },
    ],
  },
]) as readonly BuildCategory[];
