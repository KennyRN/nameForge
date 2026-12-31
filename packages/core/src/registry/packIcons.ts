// The icon each kind of note wears in the pack picker.

import {
  ICON_BIOME, ICON_BREAKDOWN_PACK, ICON_BUILDINGS, ICON_BYNAMES, ICON_CALENDAR_DAYS, ICON_COINS, ICON_COMPOUND_BREAKDOWN_PACK, ICON_COMPOUND_LIST_PACK, ICON_DEITIES,
  ICON_EMPIRE_EXPANSION_PLACE_SHAPES, ICON_EXPLORATION_PLACE_SHAPES, ICON_GEM, ICON_HISTORY, ICON_INNS, ICON_LANGUAGES, ICON_LIST_PACK, ICON_LIST_TREE, ICON_MIX_PACK, ICON_MONUMENTS,
  ICON_MOON_STARS, ICON_NATIVE_PLACE_NAMES, ICON_PLACE_PACK, ICON_RECIPE_WIZARD, ICON_ROUTES, ICON_SEAS_COASTS, ICON_SETTLEMENT_KIT, ICON_SHIPS, ICON_STREETS, ICON_TRIBAL_NAMES,
} from "../generatorIcons";
import type { CompoundGenerator } from "../packs/compound";
import type { PickerType } from "./picker";

const ICONS: Record<PickerType, string> = {
  breakdownPack: ICON_BREAKDOWN_PACK,
  listPack: ICON_LIST_PACK,
  compoundPack: ICON_COMPOUND_BREAKDOWN_PACK,
  placePack: ICON_PLACE_PACK,
  mixPack: ICON_MIX_PACK,
  recipePack: ICON_RECIPE_WIZARD,
  tribalPreset: ICON_TRIBAL_NAMES,
  groupPreset: ICON_TRIBAL_NAMES,
  realmPreset: ICON_TRIBAL_NAMES,
  bynamePreset: ICON_BYNAMES,
  vesselPreset: ICON_SHIPS,
  watersPreset: ICON_SEAS_COASTS,
  wildsPreset: ICON_BIOME,
  routePreset: ICON_ROUTES,
  streetPreset: ICON_STREETS,
  innPreset: ICON_INNS,
  buildingPreset: ICON_BUILDINGS,
  monumentPreset: ICON_MONUMENTS,
  kitPreset: ICON_SETTLEMENT_KIT,
  contentsPreset: ICON_LIST_TREE,
  eventPreset: ICON_HISTORY,
  moneyPreset: ICON_COINS,
  calendarPreset: ICON_CALENDAR_DAYS,
  skyPreset: ICON_MOON_STARS,
  thingPreset: ICON_GEM,
  peoplePreset: ICON_LANGUAGES,
  deityPreset: ICON_DEITIES,
  nativePlacePreset: ICON_NATIVE_PLACE_NAMES,
  explorationPreset: ICON_EXPLORATION_PLACE_SHAPES,
  expansionPreset: ICON_EMPIRE_EXPANSION_PLACE_SHAPES,
};

/** `generator` is a compound pack's, whose lists have an icon of their own. */
export const packTypeIconId = (type: PickerType, generator?: CompoundGenerator): string => (type === "compoundPack" && generator === "list" ? ICON_COMPOUND_LIST_PACK : ICONS[type]);
