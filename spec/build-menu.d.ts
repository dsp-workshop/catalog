import type { IconDescriptor, LocalizedText } from "./geometry.js";
import type { ItemId } from "./items.js";

/** Single hotkey slot inside a native build-bar category. */
export interface BuildCategorySlot {
  /** One-based hotkey slot index (`1..12`). */
  readonly slot: number;
  /** Building item identifier assigned to this slot. */
  readonly itemId: ItemId;
}

/** Native build-bar category descriptor (tabs `1..9`). */
export interface BuildCategory {
  /** Native category identifier (`1..9`). */
  readonly id: number;
  /** Display order in the build bar. */
  readonly order: number;
  /** Localized category display name. */
  readonly name: LocalizedText;
  /** Category icon sprite descriptor. */
  readonly icon: IconDescriptor;
  /** Ordered hotkey slots belonging to this category. */
  readonly slots: readonly BuildCategorySlot[];
}

/** Returns the native {@link BuildCategory} for a known category `id` (`1..9`). */
export declare function getBuildCategory(id: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9): BuildCategory;
/** Returns the native {@link BuildCategory} by category `id` (`1..9`), or `undefined` if absent. */
export declare function getBuildCategory(id: number): BuildCategory | undefined;

/** Returns all 9 native {@link BuildCategory} entries ordered by {@link BuildCategory.order}. */
export declare function getBuildCategories(): readonly BuildCategory[];
