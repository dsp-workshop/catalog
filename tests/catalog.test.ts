import {
  CARGO_TABLES,
  type FractionatorRecipeId,
  GAME_VERSION,
  GRID_METRES,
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
  ItemId,
  LAYER_METRES,
  PALETTE_COLORS,
  RecipeId,
  RecipeType,
  SignalIconId,
  STANDARD_PALETTE_INDICES,
  StandardPaletteColor,
  SURFACE_RADIUS,
  TECH_CAPS,
  ToneId,
} from "@dspws/catalog";
import { describe, expect, it } from "vitest";

describe("@dspws/catalog", () => {
  it("exposes immutable version, planetary constants, tech caps, and proliferator tables", () => {
    expect(GAME_VERSION).toBe("0.10.35.29659");
    expect(GRID_METRES).toBeCloseTo(1.2578937, 5);
    expect(LAYER_METRES).toBeCloseTo(4 / 3, 5);
    expect(SURFACE_RADIUS).toBe(Math.fround(200.2));
    expect(Object.isFrozen(TECH_CAPS)).toBe(true);
    expect(TECH_CAPS.storageLevel).toBe(8);
    expect(TECH_CAPS.labLevel).toBe(15);
    expect(TECH_CAPS.stationPilerLevel).toBe(4);
    expect(TECH_CAPS.buildMaxHeight).toBe(64);
    expect(CARGO_TABLES.incTable).toHaveLength(11);
    expect(CARGO_TABLES.accTable).toHaveLength(11);
    expect(CARGO_TABLES.powerTable).toHaveLength(11);
  });

  it("provides all 175 items with native metadata, bilingual labels, and icon descriptors", () => {
    const items = getItems();
    expect(items).toHaveLength(175);
    expect(Object.isFrozen(items)).toBe(true);

    const iron = getItem(ItemId.IronIngot);
    expect(iron.symbol).toBe("IronIngot");
    expect(iron.name.en).toBe("Iron Ingot");
    expect(iron.name.zh.length).toBeGreaterThan(0);
    expect(iron.stackSize).toBe(100);
    expect(iron.canBuild).toBe(false);
    expect(iron.icon.reference).toBe("ldb/item/1101");

    const belt = getItem(ItemId.ConveyorBeltMkI);
    expect(belt.upgrades).toEqual([
      ItemId.ConveyorBeltMkI,
      ItemId.ConveyorBeltMkII,
      ItemId.ConveyorBeltMkIII,
    ]);

    expect(getItem(999999)).toBeUndefined();
  });

  it("provides all 61 ground prefabs in native Unity Y-up metres with subsystem specs and model lookup", () => {
    const prefabs = getPrefabs();
    expect(prefabs).toHaveLength(61);
    expect(Object.isFrozen(prefabs)).toBe(true);

    const splitter = getPrefab(ItemId.Splitter);
    expect(splitter.isSplitter).toBe(true);
    expect(splitter.modelIndex).toBe(38);
    expect(splitter.modelCount).toBe(3);
    expect(splitter.alternateModels).toHaveLength(3);
    const alt38 = splitter.alternateModels.find((m) => m.modelIndex === 38);
    const alt39 = splitter.alternateModels.find((m) => m.modelIndex === 39);
    const alt40 = splitter.alternateModels.find((m) => m.modelIndex === 40);
    expect(alt38).toBeDefined();
    expect(alt39).toBeDefined();
    expect(alt40).toBeDefined();
    expect(Object.isFrozen(alt38)).toBe(true);
    expect(Object.isFrozen(alt39)).toBe(true);
    expect(Object.isFrozen(alt40)).toBe(true);
    expect(alt38?.hasBuildCollider).toBe(true);
    expect(alt39?.hasBuildCollider).toBe(true);
    expect(alt40?.hasBuildCollider).toBe(true);
    expect(alt38?.selectSize).toEqual({
      x: Math.fround(2.7),
      y: Math.fround(2.4),
      z: Math.fround(2.7),
    });
    expect(alt39?.selectSize).toEqual({
      x: Math.fround(2.0),
      y: Math.fround(2.94),
      z: Math.fround(2.7),
    });
    expect(alt40?.selectSize).toEqual({
      x: Math.fround(2.7),
      y: Math.fround(2.96),
      z: Math.fround(2.7),
    });
    expect(alt38?.selectCenter.y).toBe(Math.fround(1.2));
    expect(alt39?.selectCenter.y).toBe(Math.fround(1.47));
    expect(alt40?.selectCenter.y).toBe(Math.fround(1.48));
    expect(alt38?.buildCollider.pos.y).toBe(Math.fround(1.15));
    expect(alt39?.buildCollider.pos.y).toBe(Math.fround(1.3));
    expect(alt40?.buildCollider.pos.y).toBe(Math.fround(1.3));
    expect(alt38?.buildCollider.ext.x).toBe(Math.fround(1.19));
    expect(alt39?.buildCollider.ext.x).toBe(Math.fround(0.825));
    expect(alt40?.buildCollider.ext.x).toBe(Math.fround(1.19));
    expect(getPrefabByModelIndex(38)?.itemId).toBe(ItemId.Splitter);
    expect(getPrefabByModelIndex(39)?.itemId).toBe(ItemId.Splitter);
    expect(getPrefabByModelIndex(40)?.itemId).toBe(ItemId.Splitter);

    // Model 46 is shared by Accumulator (2206) and AccumulatorFull (2207) -> lowest itemId wins
    expect(getPrefabByModelIndex(46)?.itemId).toBe(ItemId.Accumulator);

    const tesla = getPrefab(ItemId.TeslaTower);
    expect(tesla.power?.isNode).toBe(true);
    expect(tesla.power?.coverRadius).toBeCloseTo(10.5, 4);
    expect(tesla.power?.connectDistance).toBeCloseTo(22.5, 4);
    expect(tesla.belt).toBeUndefined();
    expect(tesla.turret).toBeUndefined();

    const depot2 = getPrefab(ItemId.DepotMkII);
    expect(depot2.storage).toEqual({ col: 10, row: 6 });
    expect(depot2.multiLevelAlternativeIds).toEqual([ItemId.BattlefieldAnalysisBase]);
    expect(depot2.multiLevelAlternativeYawTransposes).toEqual([true]);

    const beacon = getPrefab(ItemId.HoloBeacon);
    expect(beacon.marker).toEqual({ defaultHeight: 12.5, defaultRadius: 1.5 });
    expect(beacon.power?.isConsumer).toBe(true);

    const plasma = getPrefab(ItemId.PlasmaTurret);
    expect(plasma.turret?.vsCaps).toBeGreaterThan(0);

    const rail = getPrefab(ItemId.EMRailEjector);
    expect(rail.ejector?.bulletId).toBe(ItemId.SolarSail);

    const silo = getPrefab(ItemId.VerticalLaunchingSilo);
    expect(silo.silo?.bulletId).toBe(ItemId.SmallCarrierRocket);

    expect(getPrefab(ItemId.IronIngot)).toBeUndefined();
    expect(getPrefabByModelIndex(999999)).toBeUndefined();
  });

  it("provides all 162 recipes, 706 signal icons, 24 tones, 256 palette colors, and 9 build categories", () => {
    expect(getRecipes()).toHaveLength(162);
    expect(getRecipesByType(RecipeType.Smelt)).toHaveLength(14);
    expect(getRecipesByType(RecipeType.Chemical)).toHaveLength(9);
    expect(getRecipesByType(RecipeType.Refine)).toHaveLength(3);
    expect(getRecipesByType(RecipeType.Assemble)).toHaveLength(126);
    expect(getRecipesByType(RecipeType.Particle)).toHaveLength(3);
    expect(getRecipesByType(RecipeType.Fractionate)).toHaveLength(1);
    const fracRecipeId: FractionatorRecipeId = RecipeId.DeuteriumFractionation;
    expect(getRecipe(fracRecipeId).type).toBe(RecipeType.Fractionate);
    expect(getRecipesByType(RecipeType.Research)).toHaveLength(6);
    expect(getRecipesByType(RecipeType.None)).toEqual([]);
    expect(getRecipesByType(999)).toEqual([]);

    const ironRecipe = getRecipe(RecipeId.IronIngot);
    expect(ironRecipe.type).toBe(RecipeType.Smelt);
    expect(ironRecipe.items).toEqual([ItemId.IronOre]);
    expect(ironRecipe.itemCounts).toEqual([1]);
    expect(ironRecipe.results).toEqual([ItemId.IronIngot]);
    expect(ironRecipe.resultCounts).toEqual([1]);
    expect(ironRecipe.timeSpend).toBe(60);
    expect(ironRecipe.productive).toBe(true);
    expect(ironRecipe.iconItemId).toBe(ItemId.IronIngot);
    expect(getRecipe(RecipeId.PlasmaRefining).iconItemId).toBeUndefined();
    expect(getRecipe(999999)).toBeUndefined();

    expect(getSignalIcons()).toHaveLength(706);
    expect(getSignalIcon(SignalIconId.IronIngot).category).toBe("Item");
    expect(getSignalIcon(999999)).toBeUndefined();

    expect(getTones()).toHaveLength(24);
    expect(getTone(ToneId.Alarm1).midiName).toBe("alarm-1");
    expect(getTone(999)).toBeUndefined();

    expect(PALETTE_COLORS).toHaveLength(256);
    expect(STANDARD_PALETTE_INDICES).toHaveLength(25);
    const redHex: string = getPaletteColor(StandardPaletteColor.Red);
    expect(redHex).toBe("FF342DFF");
    expect(getPaletteColor(-1)).toBeUndefined();
    expect(getPaletteColor(256)).toBeUndefined();
    expect(getPaletteColor(1.5)).toBeUndefined();

    const categories = getBuildCategories();
    expect(categories).toHaveLength(9);
    const powerCategory = getBuildCategory(1);
    expect(powerCategory.slots[0]?.itemId).toBe(ItemId.TeslaTower);
    expect(getBuildCategory(99)).toBeUndefined();

    // Reject Object.prototype keys and non-number coercions across all primary lookup helpers
    for (const badKey of ["toString", "__proto__", "valueOf", "1000", [1000]]) {
      expect(getItem(badKey as unknown as number)).toBeUndefined();
      expect(getPrefab(badKey as unknown as number)).toBeUndefined();
      expect(getRecipe(badKey as unknown as number)).toBeUndefined();
      expect(getSignalIcon(badKey as unknown as number)).toBeUndefined();
      expect(getTone(badKey as unknown as number)).toBeUndefined();
    }
  });
});
