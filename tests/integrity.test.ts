import {
  CARGO_TABLES,
  getBuildCategories,
  getBuildCategory,
  getItem,
  getItems,
  getPaletteColor,
  getPrefab,
  getPrefabByModelIndex,
  getPrefabs,
  getRecipe,
  getRecipes,
  getRecipesByType,
  getSignalIcon,
  getSignalIcons,
  getTone,
  getTones,
  PALETTE_COLORS,
  RecipeType,
  STANDARD_PALETTE_INDICES,
  TECH_CAPS,
} from "@dspws/catalog";
import { describe, expect, it } from "vitest";

function assertAcyclicAndDeeplyFrozen(root: unknown): number {
  const visited = new WeakSet<object>();
  const active = new WeakSet<object>();
  let count = 0;

  const walk = (value: unknown): void => {
    if (value === null || typeof value !== "object") {
      return;
    }
    if (active.has(value)) {
      throw new Error("Cycle detected in static catalog data graph.");
    }
    if (visited.has(value)) {
      return;
    }
    expect(Object.isFrozen(value)).toBe(true);
    visited.add(value);
    active.add(value);
    count += 1;

    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i += 1) {
        walk(value[i]);
      }
    } else {
      for (const prop of Object.values(value as Record<string, unknown>)) {
        walk(prop);
      }
    }
    active.delete(value);
  };

  walk(root);
  return count;
}

describe("@dspws/catalog full-table integrity", () => {
  it("keeps all primary IDs unique, strictly ascending, and identity-consistent", () => {
    const checkAscending = <T>(
      list: readonly T[],
      getId: (entry: T) => number,
      lookup: (id: number) => T | undefined,
    ) => {
      let prev = Number.NEGATIVE_INFINITY;
      for (const entry of list) {
        const id = getId(entry);
        expect(id).toBeGreaterThan(prev);
        expect(lookup(id)).toBe(entry);
        prev = id;
      }
    };

    checkAscending(getItems(), (e) => e.id, getItem);
    checkAscending(getPrefabs(), (e) => e.itemId, getPrefab);
    checkAscending(getRecipes(), (e) => e.id, getRecipe);
    checkAscending(getSignalIcons(), (e) => e.id, getSignalIcon);
    checkAscending(getTones(), (e) => e.id, getTone);

    const categories = getBuildCategories();
    for (let i = 0; i < categories.length; i += 1) {
      const cat = categories[i];
      if (!cat) continue;
      expect(getBuildCategory(cat.id)).toBe(cat);
      const prev = i > 0 ? categories[i - 1] : undefined;
      if (prev) {
        expect(cat.order).toBeGreaterThan(prev.order);
      }
    }
  });

  it("maintains full referential closure across items, prefabs, recipes, signals, and build menu", () => {
    for (const item of getItems()) {
      for (const up of item.upgrades) {
        expect(getItem(up)).toBeDefined();
      }
    }

    for (const prefab of getPrefabs()) {
      expect(getItem(prefab.itemId)).toBeDefined();
      expect(getPrefabByModelIndex(prefab.modelIndex)).toBeDefined();
      for (const alt of prefab.alternateModels) {
        expect(getPrefabByModelIndex(alt.modelIndex)).toBeDefined();
      }
      if (prefab.power?.productId !== undefined) {
        expect(getItem(prefab.power.productId)).toBeDefined();
      }
      if (prefab.power?.emptyId !== undefined) {
        expect(getItem(prefab.power.emptyId)).toBeDefined();
      }
      if (prefab.power?.fullId !== undefined) {
        expect(getItem(prefab.power.fullId)).toBeDefined();
      }
      if (prefab.ejector !== undefined) {
        expect(getItem(prefab.ejector.bulletId)).toBeDefined();
      }
      if (prefab.silo !== undefined) {
        expect(getItem(prefab.silo.bulletId)).toBeDefined();
      }
    }

    for (const recipe of getRecipes()) {
      for (const id of recipe.items) expect(getItem(id)).toBeDefined();
      for (const id of recipe.results) expect(getItem(id)).toBeDefined();
      if (recipe.iconItemId !== undefined) expect(getItem(recipe.iconItemId)).toBeDefined();
      if (recipe.panelItemId !== undefined) expect(getItem(recipe.panelItemId)).toBeDefined();
    }

    for (const icon of getSignalIcons()) {
      if (icon.category === "Item") {
        expect(getItem(icon.protoId)).toBeDefined();
      } else if (icon.category === "Recipe") {
        expect(getRecipe(icon.protoId)).toBeDefined();
      }
    }

    for (const cat of getBuildCategories()) {
      for (const slot of cat.slots) {
        expect(getItem(slot.itemId)).toBeDefined();
      }
    }

    for (const idx of STANDARD_PALETTE_INDICES) {
      expect(getPaletteColor(idx)).toMatch(/^[0-9A-F]{8}$/);
    }
    for (let i = 0; i < PALETTE_COLORS.length; i += 1) {
      expect(getPaletteColor(i)).toMatch(/^[0-9A-F]{8}$/);
    }
  });

  it("exposes strictly acyclic, deeply frozen data across every table and secondary bucket", () => {
    const roots: unknown[] = [
      getItems(),
      getPrefabs(),
      getRecipes(),
      getSignalIcons(),
      getTones(),
      PALETTE_COLORS,
      STANDARD_PALETTE_INDICES,
      getBuildCategories(),
      TECH_CAPS,
      CARGO_TABLES,
      ...Object.values(RecipeType).map((t) => getRecipesByType(t)),
    ];
    let totalNodes = 0;
    for (const root of roots) {
      totalNodes += assertAcyclicAndDeeplyFrozen(root);
    }
    expect(totalNodes).toBeGreaterThan(5000);
  });
});
