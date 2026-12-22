import { App, Editor, Menu, Modal, normalizePath, Notice, setIcon, stringifyYaml, TFile, TFolder } from "obsidian";
import {
  generateCompoundNamesDetailed,
  joinCompoundParts,
  generateMixNamesDetailed,
  ListGenerator,
  MarkovModel,
  PlaceNameModel,
  PlaceEnding,
  extractNamesFromMarkdown,
  buildWeightedCorpus,
  mulberry32,
} from "./markov";
import {
  createCompoundNamesFileContent,
  isCompoundPack,
  type PlaceGenerator,
  createMixNamesFileContent,
  createNamesFileContent,
  packNameFromBody,
  isWordListContent,
  applyTemplate,
  parseTemplateFields,
  type NamesFileData,
  isValidNamePackContent,
  MixPackIndexEntry,
  MixSourceRef,
  parseNamesFileContent,
  findPackInIndex,
  resolveMixSources,
  sanitizePackNameForFilename,
} from "./nameParser";
import {
  ICON_BREAKDOWN_PACK,
  ICON_INFO,
  ICON_PACKS,
  ICON_TRIBAL_NAMES,
  ICON_BYNAMES,
  ICON_SHIPS,
  ICON_HISTORY,
  ICON_ROUTES,
  ICON_SEAS_COASTS,
  ICON_STREETS,
  ICON_INNS,
  ICON_BUILDINGS,
  ICON_MONUMENTS,
  ICON_SETTLEMENT_KIT,
  ICON_DEITIES,
  ICON_EMPIRE_EXPANSION_PLACE_SHAPES,
  ICON_EXPLORATION_PLACE_SHAPES,
  ICON_NATIVE_PLACE_NAMES,
  ICON_BULLET_INSERT,
  ICON_CANCEL,
  ICON_CHECKLIST_INSERT,
  ICON_COMPOUND_BREAKDOWN_PACK,
  ICON_COMPOUND_LIST_PACK,
  ICON_CREATE_PACKS,
  ICON_PREVIOUS_GENERATIONS,
  ICON_DICE,
  ICON_LIST_PACK,
  ICON_MIX_PACK,
  ICON_PLACE_PACK,
  ICON_RECIPE_WIZARD,
  ICON_GENERIC_PLACE_NAMES,
  ICON_BIOME,
  ICON_SAVE_PRESET,
  ICON_PLUS_SQUARE,
  ICON_SAVE,
  ICON_SEED_COPY,
  ICON_SEED_LOCK,
  ICON_TEXT_INSERT,
  ICON_COINS,
  ICON_CALENDAR_DAYS,
  ICON_MOON_STARS,
  ICON_LANGUAGES,
  ICON_GEM,
  ICON_ADJUSTMENTS,
  ICON_LIST_TREE,
} from "./icons";
import { GROUP_ICONS, SECTION_ICONS } from "./sectionIcons";
import { EnterFolderPathModal } from "./folderModal";
import { type GeneratedName, generatePlaceNames, generatePlaceNamesSteps, type NameGenerateResult, type ResolvedSlot } from "./names/engine";
import { britishPlaceNamesRecipe, colonialPlaceNamesRecipe, type RecipeSettings, recipeToFrontmatter, type SlotSetting } from "./names/recipe";
import { availableTerrains, type Biome, type BiomeCatalogue, biomeCatalogue, biomeChoiceId, biomeInline, BIOMES, BRITAIN, BUILT_IN_BIOMES, SPACE_BIOMES, TERRAIN_CHOICES } from "./biomes";
import { chooseTribal, type TribalSentenceLimits, type TribalSentenceState, tribalSentence, tribalSentenceText } from "./tribes/sentence";
import {
  familyForSection,
  findFamily,
  generateGroupNames,
  GROUP_DATA,
  type GroupFamily,
  groupHistoryLabel,
  type GroupSafeguards,
  groupSetting,
  SETTING_PHRASES,
} from "./groups/engine";
import { chooseGroup, DEFAULT_GROUP_STATE, effectiveCommodity, effectiveFront, effectiveScale, groupPresetState, groupSentence, groupSentenceText, type GroupSentenceState } from "./groups/sentence";
import { isGroupSafeguardPackContent } from "./groups/safeguardPacks";
import {
  BYNAME_CULTURES_5C,
  BYNAMES_DATA,
  type BynameModule,
  type BynameOptions,
  bynameHistoryLabel,
  generateBynames,
  moduleKinds,
} from "./bynames/engine";
import {
  bynamePresetState,
  bynameSentence,
  bynameSentenceText,
  chooseByname,
  DEFAULT_BYNAME_STATE,
  effectiveLanguage,
  sectionRequest as bynameSectionRequest,
  type BynamePackInfo,
  type BynameSentenceState,
} from "./bynames/sentence";
import { isBynameSafeguardPackContent } from "./bynames/safeguardPacks";
import { generateRealmNames, REALM_CHARACTERS, REALM_CULTURES, REALM_DATA, realmHistoryLabel } from "./realms/engine";
import { generatePeopleRows, parseTypedNames, PEOPLE_CULTURES, PEOPLES_DATA, realmRowsWithPeoples } from "./peoples/engine";
import { choosePeoples, DEFAULT_PEOPLE_STATE, normalisePeoples, peopleHistory, peopleSectionRequest, peopleSentence, peopleSentenceText, type PeopleSentenceState } from "./peoples/sentence";
import { chooseRealm, DEFAULT_REALM_STATE, realmSentence, realmSentenceText, type RealmSentenceState } from "./realms/sentence";
import { isRealmSafeguardPackContent } from "./realms/safeguardPacks";
import { AIR_LAND, generateVesselNames, moduleFunctions, VESSEL_CULTURES, VESSEL_DATA, type VesselModule } from "./vessels/engine";
import { chooseVessel, defaultVesselState, vesselHistory, vesselSentence, vesselSentenceText, type VesselSentenceState } from "./vessels/sentence";
import { isVesselSafeguardPackContent } from "./vessels/safeguardPacks";
import { generateWildsNames, wildsDataOf, wildsWordBlocked, type WildsLikeModule } from "./wilds/engine";
import { chooseMix, dialsOf, extrasSegments } from "./mixSentence";
import { offeredExtras } from "./tableData";
import { mixClauseFor } from "./mixClause";
import type { Dials } from "./dials";
import { chooseWilds, defaultWildsState, wildsHistoryLabel, wildsSentence, wildsSentenceText, type WildsSentenceState } from "./wilds/sentence";
import { HyperspaceGuideModal } from "./waters/guide";
import { generateWatersNames, WATERS_DATA, watersWordBlocked, type WatersModule } from "./waters/engine";
import { chooseWaters, defaultWatersState, watersHistoryLabel, watersSentence, watersSentenceText, type WatersSentenceState } from "./waters/sentence";
import { isModulePresetContent, modulePresetContent, parseModulePreset, type RealmPreset, type RoutePreset, type StreetPreset, type InnPreset, type BuildingPreset, type MonumentPreset, type KitPreset, type EventPreset, type MoneyPreset, type TimePreset, type ThingPreset, type PeoplePreset, type DeityPreset, type ExplorationPreset, type ExpansionPreset, type NativePlacePreset, type TribalPreset, type VesselPreset, type WatersPreset, type WildsPreset } from "./presets";
import { defaultRouteSafeguards, findRouteCulture, findRouteKind, generateRouteNames, ROUTE_DATA, routeWordBlocked } from "./routes/engine";
import { chooseRoute, DEFAULT_ROUTE_STATE, routeHistoryLabel, routeSentence, routeSentenceText, type RouteSentenceState } from "./routes/sentence";
import { isSettlementSafeguardPackContent } from "./settlement/safeguardPacks";
import { generateStreetNames, STREET_DATA, STREET_KINDS, streetWordBlocked } from "./streets/engine";
import { generateInnNames, INN_DATA, INN_KINDS, innWordBlocked } from "./inns/engine";
import { BUILDING_DATA, BUILDING_KINDS, buildingWordBlocked, generateBuildingNames } from "./buildings/engine";
import { defaultMonumentSafeguards, generateMonumentNames, honoureesFromPack, MONUMENT_KINDS, monumentWordBlocked } from "./monuments/engine";
import { chooseMonument, DEFAULT_MONUMENT_STATE, monumentHistoryLabel, monumentSentence, monumentSentenceText, type MonumentSentenceState } from "./monuments/sentence";
import { EVENT_DATA, EVENT_KINDS, eventWordBlocked, generateEventNames } from "./events/engine";
import { findMoneyCulture, findMoneyKind, generateMoneyNames, MONEY_DATA, moneyWordBlocked } from "./money/engine";
import { chooseMoney, DEFAULT_MONEY_STATE, moneyHistoryLabel, moneySentence, moneySentenceText, normaliseMoney, type MoneySentenceState } from "./money/sentence";
import { findThingCulture, findThingKind, generateThingNames, THINGS_DATA, thingModuleOfSection, thingWordBlocked, type ThingModule } from "./things/engine";
import { chooseThings, DEFAULT_THING_STATE, normaliseThings, ownerSectionRequest, thingHistoryLabel, thingSentence, thingSentenceText, type ThingSentenceState } from "./things/sentence";
import { findTimeCulture, findTimeKind, generateTimeSkyNames, TIME_SKY, timeWordBlocked } from "./timesky/engine";
import { chooseTime, DEFAULT_CALENDAR_STATE, DEFAULT_SKY_STATE, normaliseTime, timeBiomeResetNotice, timeHistoryLabel, timeSentence, timeSentenceText, type TimeSentenceLimits, type TimeSentenceState } from "./timesky/calendarSentence";
import { DEITY_CULTURES, DEITY_DATA, DEITY_KINDS, deityWordBlocked, generateDeityNames } from "./deities/engine";
import { type SacredPlaceField, chooseDeity, chooseSacredPlace, DEFAULT_DEITY_STATE, DEFAULT_SACRED_PLACE_STATE, DEITIES_MODULE_KINDS, deityHistoryLabel, deityPresetModule, deitySentence, deitySentenceText, effectiveDeityState, sacredPlaceAsDeityState, sacredPlaceHistoryLabel, sacredPlaceSentence, type DeitySentenceState, type SacredPlaceSentenceState } from "./deities/sentence";
import { chooseEvent, DEFAULT_EVENT_STATE, eventHistoryLabel, eventSentence, eventSentenceText, type EventSentenceState } from "./events/sentence";
import { generateKit, rerollKit, type Kit, type KitSafeguards, type KitSectionKey } from "./settlement/kit";
import { freeNotePath, kitMarkdown, kitNoteContent, type KitNoteSettings } from "./settlement/kitFormat";
import { chooseKit, DEFAULT_KIT_STATE, kitHistoryLabel, kitSentence, kitSentenceText, type KitSentenceState } from "./settlement/kitSentence";
import { buildingHistoryLabel, buildingSentence, buildingSentenceText, chooseBuilding, DEFAULT_BUILDING_STATE, type BuildingSentenceState } from "./buildings/sentence";
import { chooseInn, DEFAULT_INN_STATE, innFormFor, innHistoryLabel, innSentence, innSentenceText, type InnSentenceState } from "./inns/sentence";
import { chooseStreet, DEFAULT_STREET_STATE, streetHistoryLabel, streetSentence, streetSentenceText, type StreetSentenceState } from "./streets/sentence";
import { loadVocabulary } from "./settlement/vocabPacks";
import { confirmReplace, PresetSaveModal } from "./presetModal";
import { builtinTemplates, examplePacks, isExamplePackPath, templateNameCount, templatePartTexts, templateText, type TemplateType, templateTypeFor } from "./templates";
import { DEFAULT_LAND, LandButton, landHistorySuffix, type LandState } from "./landMenu";
import { isSafeguardPackContent, mergeSafeguards, parseSafeguardPack, type Safeguards } from "./tribes/safeguardPacks";
import { folderNoteNames } from "./folderNames";
import { clashMessage, folderNameProblems, nameClash, nameProblem, newNameProblem, type NoteName, packNameOfNote, phraseProblem } from "./noteNames";
import { biomeLinkTitle, landClauseBiomeItems, startFromItems } from "./biomeMenus";
import { type BiomePackSource, biomeToText, builtInForPackName, diffAgainstBase, isBiomePackContent, parseBiomePackContent, resolveBiomePacks } from "./biomePacks";
import {
  findTradition,
  generateTribalNames,
  TRIBAL_DATA,
  TRIBAL_TRADITIONS,
  tribalDetailsLine,
  tribalHistoryLabel,
  type TribalRegister,
} from "./tribes/engine";
import { generateRiverNames, RIVER_SETTINGS, type RiverSetting } from "./rivers/engine";
import { cultureUsesBiomes, eraUsesLand, findCulture, findEra, generateWorldPlaceNames, INTERSTELLAR_ERA, WORLD_CULTURES, worldHistoryLabel } from "./world/engine";
import { isRecipeContent, parseRecipeContent, RecipeHost } from "./recipeHost";
import {
  type BritishPlaceState,
  britishPresetOf,
  britishRecipe,
  type ColonialPlaceState,
  colonialPresetOf,
  colonialPresetState,
  colonialRecipe,
  generateBritishPlace,
  generateColonialPlace,
  generateWorldPlace,
  nativePresetState,
  settlementPresetRecipe,
  sourcesOfRecipeSlots,
  withPresetSources,
  type PlaceLand,
  type WorldPlaceState,
  worldPresetOf,
} from "./names/placeRun";
import {
  chooseNames,
  fillPlan,
  chooseSlotSource,
  freshSlotSources,
  namesClosing,
  NO_SLOT_OPTIONS,
  ownNamesSuffix,
  slotChoiceMenu,
  type SlotFolderOptions,
  type SlotPart,
  type SlotSegment,
  slotPartOf,
  slotSegmentsText,
  slotSentence,
  type SlotSources,
  usesOwnNames,
} from "./names/slotSentence";
import { CONTEXT_PHRASES, contextPhrasesFor, partsNote, traditionLabel } from "./colonialWording";
import {
  parseNameSections,
  type SectionedNames,
  headingOptions,
  labelledLists,
  type SectionOption,
  sectionOptions,
  wholePackOption,
  breakdownSettingsFor,
  emptyListNotice,
  selectSectionNames,
  shortBreakdownLists,
  shortListsSaveNotice,
  smallListNotice,
} from "./packs/sections";
import { generateLabelledNames } from "./packs/labelled";
import { placeBuildOptions, type PlacePartKeys, placePartKeys } from "./packs/placeParts";
import {
  type CompoundGenerator,
  type CompoundPart,
  type CompoundPartGenerator,
  type CompoundUse,
  COMPOUND_USE_PHRASES,
  COMPOUND_USES,
  compoundPartData,
  compoundPartFromText,
  compoundPartsFor,
  compoundSettings,
  compoundTitles,
  generateCompoundTitled,
  partIsBreakdown,
  serialiseCompoundPart,
} from "./packs/compound";
import { AGEING, type AgeingCandidate, ageName, validateSource } from "./ageing/engine";
import { TakeoverView } from "./takeoverView";
import { renderLoading, waitForPaint, waitForTask } from "./loading";
import { AGEING_INSERT_FORMATS, type AgeingInsertFormat, DEFAULT_AGEING_INSERT_FORMAT, formatAgedName, TRAIL_SEPARATOR } from "./ageing/format";
import {
  GENERIC_PLACE_NAMES_HISTORY_NAME,
  PLACE_SHAPE_REGIONS,
} from "./placeShapes";
import {
  type ColonialPart,
  colonialContexts,
  colonialHistoryLabel,
  COLONIAL_TRADITIONS,
  isTraditionAvailable,
} from "./colonialShapes";
import { DEFAULT_NAMES_FOLDER, ensureVaultFolder, resolveNamesFolderPath } from "./paths";

/** `tribalPreset` (Presets brief §9) and `groupPreset` (Group brief §13): module preset notes, run
 * as-is from the pack dropdown. */
type NamePackType = "breakdownPack" | "listPack" | "compoundPack" | "placePack" | "mixPack" | "recipePack" | "tribalPreset" | "groupPreset" | "bynamePreset" | "vesselPreset" | "watersPreset" | "wildsPreset" | "realmPreset" | "routePreset" | "streetPreset" | "innPreset" | "buildingPreset" | "monumentPreset" | "kitPreset" | "eventPreset" | "moneyPreset" | "calendarPreset" | "skyPreset" | "thingPreset" | "peoplePreset" | "deityPreset" | "nativePlacePreset" | "explorationPreset" | "expansionPreset";

import {
  BRITISH_PLACE_NAMES_HISTORY_NAME,
  historySection,
  type NameForgeSection,
  RIVER_NAMES_HISTORY_NAME,
  SECTION_LABELS,
  BYNAME_SECTIONS,
  VESSEL_SECTIONS,
  THING_SECTIONS,
  WATERS_SECTIONS,
  WILDS_LIKE_SECTIONS,
  TRIBAL_NAMES_HISTORY_NAME,
  WORLD_PLACE_NAMES_HISTORY_NAME,
  SETTLEMENT_NAMES_HISTORY_NAME,
  GROUP_LABELS,
  SECTION_GROUPS,
  type SectionGroup,
  sectionGroup,
  SWITCHER_ORDER,
} from "./sections";
import { SETTLEMENT_SIZES, sizeLabel, type SizeKey } from "./settlement/data";
import { fillSettlementNames, generateSettlementNames, type SettlementNamesOptions, type SettlementSetting } from "./settlement/names";
import { SETTLEMENT_SETTINGS, settingLabel, settlementSentenceText, sizeChoices } from "./settlement/sentence";
import { ALIEN_CHOICES, biomePhrase, explorersPhrase, incomersPhrase, regionPhrase, SPACE_HEADING_TIP, terrainPhrase, UNKNOWN_COUNTRY, wizardSentenceText } from "./colonialSentence";

/** History label for british place names runs; older "place name shapes" entries keep theirs. */

/** The colonial shape generators (colonialShapes.ts): part 2 and part 2a. */
/** Wizard retirement brief §4: the place-name presets' pack types. */
const isPlacePresetType = (type: NamePackType) => type === "nativePlacePreset" || type === "explorationPreset" || type === "expansionPreset";

const COLONIAL_SECTION_PART: Partial<Record<NameForgeSection, ColonialPart>> = {
  explorationPlaceShapes: "2",
  empireExpansionPlaceShapes: "2a",
};

/** "label · Region label" when a region is chosen; the label alone for All Britain. */
const withRegion = (label: string, regionCode: string | undefined) => {
  const region = PLACE_SHAPE_REGIONS.find((r) => r.code === regionCode);
  return region ? `${label} · ${region.label}` : label;
};



/** A module's label in the box beside the trigger: "Native place names". */
const moduleLabel = (section: NameForgeSection) => SECTION_LABELS[section].charAt(0).toUpperCase() + SECTION_LABELS[section].slice(1);

/** Place modules split brief §9.3: the heading over a retired module's preset. */
const RETIRED_PRESET_HEADING = "From a retired module: runs as saved";

/** The folder clashes already shown this session, so each is named once. */
const shownFolderClashes = new Set<string>();

type SentenceChoice = { id: string | undefined; label: string; title?: string; /** A tooltip on the menu item (a pack that replaces a built-in biome: "Your version: {file name}"). */ tip?: string; /** A disabled heading shown before this choice. */ heading?: string; headingTip?: string };

/** Shown in the pack box on the first open of each Obsidian session; the arrow points at the
 * section trigger. */
/** Place names' first-box choice for the British generator; every other choice is a world culture id. */
/** The land state keys a native sentence uses: place names' own, and settlement names' (urban brief §3). */
interface NativeLandKeys {
  britain: string;
  world: (cultureId: string) => string;
  interstellar: string;
}
const PLACE_LAND_KEYS: NativeLandKeys = { britain: "britain", world: (id) => `world:${id}`, interstellar: "world:interstellar" };
const SETTLEMENT_LAND_KEYS: NativeLandKeys = { britain: "settlement:british", world: (id) => `settlement:world:${id}`, interstellar: "settlement:world:interstellar" };

const PLACE_BRITAIN = "britain";
/** Place names' first-box choice for British river names (the river engine's British setting). */
const PLACE_BRITISH_RIVERS = "british-rivers";

const SESSION_HINT = "← click here for specialist modules, or here for your name packs";
let sessionHintShown = false;


function packTypeIconId(packType: NamePackType, subGenerator?: CompoundGenerator): string {
  // Both preset kinds wear the group names icon.
  if (packType === "tribalPreset" || packType === "groupPreset") return ICON_TRIBAL_NAMES;
  if (packType === "bynamePreset") return ICON_BYNAMES;
  if (packType === "vesselPreset") return ICON_SHIPS;
  if (packType === "watersPreset") return ICON_SEAS_COASTS;
  if (packType === "wildsPreset") return ICON_BIOME;
  if (packType === "realmPreset") return ICON_TRIBAL_NAMES;
  if (packType === "routePreset") return ICON_ROUTES;
  if (packType === "streetPreset") return ICON_STREETS;
  if (packType === "innPreset") return ICON_INNS;
  if (packType === "buildingPreset") return ICON_BUILDINGS;
  if (packType === "monumentPreset") return ICON_MONUMENTS;
  if (packType === "kitPreset") return ICON_SETTLEMENT_KIT;
  if (packType === "eventPreset") return ICON_HISTORY;
  if (packType === "moneyPreset") return ICON_COINS;
  if (packType === "calendarPreset") return ICON_CALENDAR_DAYS;
  if (packType === "skyPreset") return ICON_MOON_STARS;
  if (packType === "thingPreset") return ICON_GEM;
  if (packType === "peoplePreset") return ICON_LANGUAGES;
  if (packType === "deityPreset") return ICON_DEITIES;
  // Wizard retirement brief §4: each place-name preset wears its module's icon.
  if (packType === "nativePlacePreset") return ICON_NATIVE_PLACE_NAMES;
  if (packType === "explorationPreset") return ICON_EXPLORATION_PLACE_SHAPES;
  if (packType === "expansionPreset") return ICON_EMPIRE_EXPANSION_PLACE_SHAPES;
  if (packType === "recipePack") {
    // Presets brief §2.2: recipe packs wear the wizard's pen-in-pin icon.
    return ICON_RECIPE_WIZARD;
  }
  if (packType === "compoundPack") {
    return subGenerator === "list" ? ICON_COMPOUND_LIST_PACK : ICON_COMPOUND_BREAKDOWN_PACK;
  }
  if (packType === "mixPack") {
    return ICON_MIX_PACK;
  }
  if (packType === "placePack") {
    return ICON_PLACE_PACK;
  }
  return packType === "listPack" ? ICON_LIST_PACK : ICON_BREAKDOWN_PACK;
}

function packSubGenerator(packType: NamePackType, compoundGenerator?: CompoundGenerator): CompoundGenerator | undefined {
  if (packType === "compoundPack") return compoundGenerator;
  return undefined;
}

interface SourceGenerationResult {
  names: string[];
  seed: number;
  /** Discovered place-name endings, present only for placePack generations. */
  endings?: PlaceEnding[];
}

function resolveSeed(seed?: number): number {
  return seed !== undefined && Number.isFinite(seed)
    ? Math.floor(seed) >>> 0
    : (Math.random() * 0xffffffff) >>> 0;
}

function generateNamesFromSource(
  namesText: string,
  packType: NamePackType,
  count: number = 6,
  settings: NameForgeSettings = {},
  seed?: number,
  /** Compound brief §2.3: a small Breakdown list's looser settings. */
  breakdown?: { allowSourceCopies: boolean; strictness: number },
  /** Place generators brief §2.2: a list place pack picks names as written. */
  placeGenerator?: PlaceGenerator,
  /** Place fixed parts brief §5: the place pack's fixed-part keys. */
  placeParts: PlacePartKeys = {},
): SourceGenerationResult {
  const names = extractNamesFromMarkdown(namesText);
  const resolvedSeed = resolveSeed(seed);
  if (names.length === 0) {
    return { names: [], seed: resolvedSeed };
  }

  if (packType === "listPack" || (packType === "placePack" && placeGenerator === "list")) {
    const generator = new ListGenerator();
    generator.train(names);
    return { names: generator.generateMultiple(count, mulberry32(resolvedSeed)), seed: resolvedSeed };
  }

  if (packType === "placePack") {
    const model = PlaceNameModel.build(names, placeBuildOptions(placeParts));
    const result = model.generateDetailed({
      count,
      faithfulness: settings.faithfulness ?? 2,
      strictness: settings.strictness ?? 3,
      ...breakdown,
      seed: resolvedSeed,
    });
    return { names: result.names, seed: result.seed, endings: model.endings };
  }

  const model = MarkovModel.build(names);
  const result = model.generateDetailed({
    count,
    faithfulness: settings.faithfulness ?? 2,
    strictness: settings.strictness ?? 3,
    ...breakdown,
    seed: resolvedSeed,
  });
  return { names: result.names, seed: result.seed };
}

/** Compound brief §5.1: the pack sentence's bracketed example for each parts and joining. */
const COMPOUND_EXAMPLES: Record<string, string> = {
  "2-joined": "Wulf+stan = Wulfstan",
  "2-spaced": "Lofty+Tiger = Lofty Tiger",
  "3-joined": "Æthel+wulf+stan = Æthelwulfstan",
  "3-spaced": "Julius+Octavia+Caesar = Julius Octavia Caesar",
};

/** A sentence phrase that opens a menu of choices (as the generate view's sentenceLink, for the editor). */
function menuLink(
  sentence: HTMLElement,
  text: string,
  title: string,
  choices: { id: string; label: string }[],
  current: string,
  choose: (id: string) => void,
) {
  const a = sentence.createEl("a", { cls: "nameforge-recipe-editor__sentence-link", text, attr: { href: "#", role: "button", title } });
  a.addEventListener("click", (event) => {
    event.preventDefault();
    const menu = new Menu();
    for (const c of choices) menu.addItem((item) => item.setTitle(c.label).setChecked(c.id === current).onClick(() => choose(c.id)));
    menu.showAtMouseEvent(event);
  });
}

/** Place generators brief §4.3: the compound place sentence's examples. */
const PLACE_COMPOUND_EXAMPLES: Record<string, string> = {
  "2-joined": "Ash+ford = Ashford",
  "2-spaced": "Kings+Bridge = Kings Bridge",
  "3-joined": "Ash+wick+ham = Ashwickham",
  "3-spaced": "Old+Kings+Bridge = Old Kings Bridge",
};

/** A template in the Create Pack templates pane: names (or a box's text), or compound parts. */
interface TemplateEntry {
  name: string;
  names?: string[];
  parts?: string[][];
  partTexts?: string[];
  text?: string;
  count?: number;
  placeGenerator?: PlaceGenerator;
}

/**
 * Compound brief §5, Place generators brief §4.3: the compound pack sentence with its bracketed
 * example, a sentence above each part box, and the part boxes (which keep `## title` lines).
 * Shared by people compound packs and compound place packs; only the examples differ.
 */
class CompoundPartsEditor {
  private count: 2 | 3 = 2;
  private generator: CompoundGenerator = "breakdown";
  private joining: "joined" | "spaced" = "joined";
  private partUse: CompoundUse[] = ["all", "all", "all"];
  private partGenerators: CompoundPartGenerator[] = ["breakdown", "breakdown", "breakdown"];
  private sentenceEl: HTMLElement;
  private partSentenceEls: HTMLElement[] = [];
  private textareas: HTMLTextAreaElement[] = [];
  private wrappers: HTMLElement[] = [];

  constructor(container: HTMLElement, private examples: Record<string, string>, placeholderExample: string) {
    this.sentenceEl = container.createDiv({ cls: "nameforge-recipe-editor__sentence nameforge-modal__compound-sentence" });
    const boxes = container.createDiv({ cls: "nameforge-modal__part-boxes" });
    for (let i = 0; i < 3; i++) {
      const wrapper = boxes.createDiv({ cls: "nameforge-modal__part-box" });
      this.partSentenceEls.push(wrapper.createDiv({ cls: "nameforge-modal__part-label" }));
      this.textareas.push(
        wrapper.createEl("textarea", {
          cls: "nameforge-modal__textarea",
          attr: {
            placeholder: `Paste name elements as CSV, one per line, or space-separated. Start a line with # to name the pack, and with ## to add a separator.\n\n${placeholderExample}\n\n---\n\n# pack name\nThe name of the pack. Put it in any part box; it's used instead of the Pack Name box, which can be left empty. Without it, the Pack Name box (or YAML packName) names the pack.\n\n# Part N\nThe heading nameForge writes above each part (# Part 1, # Part 2, # Part 3) in a saved pack. It's never read as the pack name.\n\n## pack separator\nThe pack separator is used to divide a part into titles such as male, female or child.`,
            rows: "6",
          },
        }),
      );
      this.wrappers.push(wrapper);
    }
    this.render();
  }

  /** The values to save: parts (with titles), generator, joining and the per-part settings. */
  values() {
    return {
      parts: this.textareas.slice(0, this.count).map((t) => compoundPartFromText(t.value || "")),
      generator: this.generator,
      joining: this.joining,
      partUse: this.partUse.slice(0, this.count),
      partGenerators: this.generator === "combined" ? this.partGenerators.slice(0, this.count) : undefined,
    };
  }

  /** The first `# Name` line across the part boxes in use. */
  packName(): string | undefined {
    for (const t of this.textareas.slice(0, this.count)) {
      const name = packNameFromBody(t.value || "");
      if (name) return name;
    }
    return undefined;
  }

  hasText(count: number): boolean {
    return this.textareas.slice(0, count).some((t) => t.value.trim());
  }

  /** Fills the part boxes and sets the parts count to match. */
  fill(texts: string[]) {
    texts.forEach((text, i) => (this.textareas[i].value = text));
    this.count = texts.length >= 3 ? 3 : 2;
    this.render();
  }

  private render() {
    const sentence = this.sentenceEl;
    sentence.empty();
    sentence.appendText("Names have ");
    menuLink(sentence, String(this.count), "How many parts each name has", ["2", "3"].map((v) => ({ id: v, label: v })), String(this.count), (id) => {
      this.count = id === "3" ? 3 : 2;
      this.render();
    });
    sentence.appendText(" parts, built as ");
    menuLink(
      sentence,
      this.generator,
      "Breakdown makes new parts from the lists; list uses them as written; combined sets each part",
      (["breakdown", "list", "combined"] as const).map((v) => ({ id: v, label: v })),
      this.generator,
      (id) => {
        this.generator = id as CompoundGenerator;
        this.render();
      },
    );
    sentence.appendText(" and ");
    menuLink(sentence, this.joining, "Joined into one word, or spaced as separate words", ["joined", "spaced"].map((v) => ({ id: v, label: v })), this.joining, (id) => {
      this.joining = id === "spaced" ? "spaced" : "joined";
      this.render();
    });
    sentence.appendText(` (${this.examples[`${this.count}-${this.joining}`]})`);
    this.partSentenceEls.forEach((el, i) => {
      el.empty();
      el.appendText(`Part ${i + 1} is used `);
      menuLink(el, COMPOUND_USE_PHRASES[this.partUse[i]], "How often this part is in a name", COMPOUND_USES.map((u) => ({ id: u, label: COMPOUND_USE_PHRASES[u] })), this.partUse[i], (id) => {
        this.partUse[i] = id as CompoundUse;
        this.render();
      });
      if (this.generator !== "combined") return;
      el.appendText(", and is a ");
      menuLink(el, this.partGenerators[i], "Breakdown makes new parts from the list; list uses them as written", ["breakdown", "list"].map((v) => ({ id: v, label: v })), this.partGenerators[i], (id) => {
        this.partGenerators[i] = id === "list" ? "list" : "breakdown";
        this.render();
      });
    });
    this.wrappers[2]?.toggle(this.count === 3);
  }
}

/** A results row's name, without any list tag (Compound brief §1.3). */
function resultName(el: Element): string {
  return el.getAttribute("data-name") ?? el.textContent ?? "";
}

function parseSeedInput(value?: string): number | undefined {
  if (!value || !value.trim()) return undefined;
  const parsed = Number(value.trim());
  return Number.isFinite(parsed) ? Math.floor(parsed) >>> 0 : undefined;
}

function formatHistoryTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

export const MAX_HISTORY_ENTRIES = 50;

export interface GenerationHistoryEntry {
  packName: string;
  timestamp: string;
  seed: number;
  count?: number;
  /** Settlement kit §1.2: the kit's whole block, shown again from history. */
  block?: string;
}

/** One name-ageing run, kept in its own history (never in generation history). */
export interface AgeingHistoryEntry {
  timestamp: string;
  seed: number;
  /** e.g. "Londinium → Old English (depth 3, count 5)". */
  label: string;
}

export interface NameForgeSettings {
  namesFilePath?: string;
  packName?: string;
  folderPath?: string;
  /** Settlement kit §9.3: where "Create note" writes settlements; the names folder plus /Settlements when unset. */
  settlementsFolder?: string;
  faithfulness?: number;
  strictness?: number;
  previousGenerations?: GenerationHistoryEntry[];
  ageingHistory?: AgeingHistoryEntry[];
}

interface NameForgePluginLike {
  app: App;
  settings: NameForgeSettings;
  saveSettings(): Promise<void>;
}

/** One module's own results area, seed state and status line (see NameForgeModal.sectionViews). */
interface SectionView {
  resultsEl: HTMLElement;
  currentSeed: number | null;
  seedLocked: boolean;
  seedInputEl: HTMLInputElement | null;
  seedLockButton: HTMLButtonElement | null;
  status: string;
}



export class NameForgeModal extends Modal {
  public plugin: NameForgePluginLike;
  private resultsEl: HTMLElement | null = null;
  private statusEl: HTMLElement | null = null;
  private packDropdownEl: HTMLElement | null = null;
  private packDropdownTrigger: HTMLButtonElement | null = null;
  private packDropdownIconEl: HTMLElement | null = null;
  private packDropdownLabelEl: HTMLElement | null = null;
  private packDropdownMenuEl: HTMLElement | null = null;
  private isPackDropdownOpen = false;
  /** Never persisted — every open starts on the markov generator. */
  private activeSection: NameForgeSection = "markov";
  private sectionTriggerEl: HTMLElement | null = null;
  private sectionMenuEl: HTMLElement | null = null;
  private isSectionMenuOpen = false;
  /** The pack box shown in place of the markov pack dropdown while a placeholder section is
   * active — the only thing a section switch changes. */
  private sectionStubEl: HTMLElement | null = null;
  private sectionStubLabelEl: HTMLElement | null = null;
  /** The region dropdown shown beside the trigger in both shape sections. */
  private regionDropdownEl: HTMLElement | null = null;
  private regionTriggerEl: HTMLButtonElement | null = null;
  private regionLabelEl: HTMLElement | null = null;
  private regionMenuEl: HTMLElement | null = null;
  private isRegionMenuOpen = false;
  /** Region code, or undefined for All Britain. Session only — never persisted. */
  private selectedRegion: string | undefined = undefined;
  /** River names (river brief §6.8): setting and, for British, region. Session only. */
  private riverSetting: RiverSetting = "british";
  private riverRegion: string | undefined = undefined;
  /** Tribal brief §19.5: the river module's colonial settings' biome; undefined is Unknown country. */
  /** Land brief §6: each module's biome and terrain, kept for the session. */
  private landStates: Record<string, LandState> = {};
  private landButton: LandButton | null = null;
  /** The user's biome packs, as last resolved (Land brief §9.5). */
  private customBiomes: Biome[] = [];
  private biomeStamp = "";
  /** Problems found resolving the biome packs, for the editor's status line. */
  public biomeProblems: string[] = [];
  /** Tribal names' choices (Tribal brief §18.2), kept for the session like the colonial modules'. */
  /** Group brief §2.5: each group-name module's sentence choices (session only). */
  private groupStates: Record<string, GroupSentenceState> = {};
  /** Bynames brief §2.5: each bynames module's choices, and the vault's people packs for the sentence. */
  private bynameStates: Partial<Record<BynameModule, BynameSentenceState>> = {};
  private bynamePacks: BynamePackInfo[] = [];
  private bynamePacksLoaded = false;
  /** Wizard retirement brief §3: native British place names' slot sources (names placeholders or chosen per slot). */
  private placeSlots: SlotSources = freshSlotSources();
  /** The names folder's packs and word lists, as the slot menus list them. */
  private slotFolderOptions: SlotFolderOptions = NO_SLOT_OPTIONS;
  private slotFolderLoaded = false;
  /** Exploration's (part 2) and expansion's (part 2a) slot sources. */
  private colonialSlots: Record<ColonialPart, SlotSources> = { "2": freshSlotSources(), "2a": freshSlotSources() };
  /** Ships brief §2.4: each vessel module's choices, session only. */
  private vesselStates: Partial<Record<VesselModule, VesselSentenceState>> = {};
  /** Seas and coasts brief §2: each waters module's choices, session only. */
  private watersStates: Partial<Record<WatersModule, WatersSentenceState>> = {};
  /** Wild lands brief §2.4: each terrain module's choices, session only. */
  private wildsStates: Partial<Record<WildsLikeModule, WildsSentenceState>> = {};
  /** Realms brief §2.4: the realms sentence's choices, session only. */
  private realmState: RealmSentenceState = { ...DEFAULT_REALM_STATE };
  /** Route names brief §2.4: the route sentence's choices, session only. */
  private routeState: RouteSentenceState = { ...DEFAULT_ROUTE_STATE };
  /** Streets brief §2.4: the streets sentence's choices, session only. */
  private streetState: StreetSentenceState = { ...DEFAULT_STREET_STATE };
  /** Inns brief §2.4: the inns sentence's choices, session only. */
  private innState: InnSentenceState = { ...DEFAULT_INN_STATE };
  /** Buildings brief §2: the buildings sentence's choices, session only. */
  private buildingState: BuildingSentenceState = { ...DEFAULT_BUILDING_STATE };
  /** Monuments brief §2: the monuments sentence's choices, session only. */
  private monumentState: MonumentSentenceState = { ...DEFAULT_MONUMENT_STATE };
  /** Settlement kit §2: the kit sentence's choices, session only, and the kit on show. */
  private kitState: KitSentenceState = { ...DEFAULT_KIT_STATE };
  private currentKit: Kit | null = null;
  /** Events brief §2: the events sentence's choices, session only. */
  private eventState: EventSentenceState = { ...DEFAULT_EVENT_STATE };
  /** Money brief §2: the money and coins sentence's choices, session only. */
  private moneyState: MoneySentenceState = { ...DEFAULT_MONEY_STATE };
  /** Time and sky brief §2: the calendars and sky lore sentences' choices, session only. */
  private calendarState: TimeSentenceState = { ...DEFAULT_CALENDAR_STATE };
  private skyState: TimeSentenceState = { ...DEFAULT_SKY_STATE };
  /** Named things brief §2.5: each module keeps its own sentence state, session only. */
  private thingStates: Partial<Record<ThingModule, ThingSentenceState>> = {};
  /** Peoples and tongues brief §2: the module's choices and typed names, session only. */
  private peopleState: PeopleSentenceState = { ...DEFAULT_PEOPLE_STATE };
  private peopleBoxEl: HTMLTextAreaElement | null = null;
  /** Set while a preset opens the module, so selected results don't overwrite its names. */
  private skipPeopleFill = false;
  /** Deities brief §2: the deities sentence's choices, session only. */
  private deityState: DeitySentenceState = { ...DEFAULT_DEITY_STATE };
  /** Line-up brief §2.3: the sacred places module's own choices. */
  private sacredPlaceState: SacredPlaceSentenceState = { ...DEFAULT_SACRED_PLACE_STATE };
  /** Each switcher group's last-used module (session only). */
  private groupModule: Record<SectionGroup, NameForgeSection> = { placeNames: "lands", urban: "settlementNames", seasCoasts: "seasLakes", wildLands: "mountainNames", groupNames: "tribalNames", bynames: "epithets", vehicles: "ships", namedThings: "armsNames", advanced: "nameAgeing" };
  private tribal: {
    tradition: string;
    register: TribalRegister;
    groupType: string | undefined;
    perspective: string | undefined;
    hostile: boolean;
  } = { tradition: "general", register: "plain", groupType: undefined, perspective: undefined, hostile: false };
  /** Land brief §8.1: river names' peoples (session only). */
  private riverPeoples: { mode: "tribal" | "placeholder"; tradition: string } = { mode: "tribal", tradition: "general" };
  private riverOptionsButton: HTMLButtonElement | null = null;
  /** Place names: Britain (PLACE_BRITAIN) or a world culture, and the era chosen for each culture. Session only. */
  private worldCulture: string = PLACE_BRITAIN;
  private worldEras: Record<string, string> = {};
  private secondBoxRowEl: HTMLElement | null = null;
  private secondBoxDropdownEl: HTMLElement | null = null;
  private secondBoxTriggerEl: HTMLElement | null = null;
  private secondBoxLabelEl: HTMLElement | null = null;
  private isSecondBoxMenuOpen = false;
  private setSecondBoxMenuOpen: (open: boolean) => void = () => {};
  private secondBoxObserver: ResizeObserver | null = null;
  /** The place-name modules' etymology toggle: off by default (river brief §2, §3). Session only. */
  private moduleEtymology = false;
  /** Colonial tradition and context per part; undefined = General / None. Session only. */
  private selectedTradition: Record<ColonialPart, string | undefined> = { "2": undefined, "2a": undefined };
  /** Each part's context, starting on its first (as the wizard does): wild and unsettled lands, ruling over the locals. */
  /** Stellar brief §5.8: alien life under a space biome, per colonial part (session only). */
  private colonialAliens: Record<ColonialPart, boolean> = { "2": false, "2a": false };
  private selectedContext: Record<ColonialPart, string | undefined> = { "2": CONTEXT_PHRASES["2"][0][0], "2a": CONTEXT_PHRASES["2a"][0][0] };
  /** Urban brief §3: settlement names' own choices; changing them never changes place names or the colonial modules. Session only. */
  private settlementState = {
    size: "any" as SizeKey,
    setting: "native" as SettlementSetting,
    culture: "britain",
    eras: {} as Record<string, string>,
    region: undefined as string | undefined,
    tradition: { "2": undefined, "2a": undefined } as Record<ColonialPart, string | undefined>,
    context: { "2": CONTEXT_PHRASES["2"][0][0], "2a": CONTEXT_PHRASES["2a"][0][0] } as Record<ColonialPart, string | undefined>,
    aliens: { "2": false, "2a": false } as Record<ColonialPart, boolean>,
    /** Brief 8 §21.3: the mix switch and the dials; absent is ‹as one culture›. Session only (a settlement names preset is a recipe, which has no place for them yet). */
    mixed: undefined as boolean | undefined,
    dials: undefined as Dials | undefined,
    /** Brief 8 §26: the extra settings of the settlement names sentence (session only, like the mix switch). */
    extras: undefined as string[] | undefined,
    /** Wizard retirement brief §3.1: slot sources for its British, new lands and settled lands settings. */
    // Northern Europe brief 5c §13.1: a new settlement names state draws real-world names, as every module's people link does; a stored preset runs as saved.
    slots: { native: freshSlotSources("real"), "new-lands": freshSlotSources("real"), "settled-lands": freshSlotSources("real") } as Record<SettlementSetting, SlotSources>,
  };
  /** The loaded recipe preset's shape, when it is a settlement names preset (it then opens in settlement names). */
  private settlementPreset: Partial<RecipeSettings["shape"]> | undefined = undefined;
  /** The loaded settlement names preset's slots, applied to the setting it was saved with when it opens. */
  private settlementPresetSlots: Record<string, SlotSetting> | undefined = undefined;
  private contextRowEl: HTMLElement | null = null;
  private quantityToggleEl: HTMLElement | null = null;
  private generatePillEl: HTMLElement | null = null;
  private generateButtonEl: HTMLButtonElement | null = null;
  /** Name ageing controls and state. Session only. */
  private ageingControlsEl: HTMLElement | null = null;
  private ageingQuantityEl: HTMLElement | null = null;
  private ageingSourceInput: HTMLInputElement | null = null;
  private ageingDepth: number = AGEING.depth.default;
  private ageingCount: number = AGEING.count.default;
  private ageingFormat: AgeingInsertFormat = DEFAULT_AGEING_INSERT_FORMAT;
  private ageingTargetPath: string | undefined = undefined;
  private ageingPacks: { path: string; label: string; reason?: string }[] = [];
  /** Name takeover section (takeoverView.ts). Session only. */
  private readonly takeoverView = new TakeoverView({
    settings: () => this.plugin.settings,
    scanFolderPacks: () => this.scanFolderPacks(),
    targetNames: (entry, index) => this.ageingTargetNames(entry, index),
    targetReason: (entry, index) => this.targetPackReason(entry, index),
    lockedSeed: () => (this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined),
    setCurrentSeed: (seed) => {
      this.currentSeed = seed;
    },
    buildSeedControls: (container) => this.buildSeedControls(container),
    insertPlainText: (text) => this.insertPlainText(text),
    insertNamesAsList: (lines, listType) => this.insertNamesAsList(lines, listType),
    setClearSelection: (clear) => {
      this.clearResultsSelection = clear;
    },
    setStatus: (text) => this.setStatus(text),
    onNativeLabelChange: () => {
      this.updateRegionLabel();
      this.updateSecondBoxLabel();
      this.renderContextRow();
    },
  });
  private guideButton: HTMLButtonElement | null = null;
  private quantityButtons: HTMLButtonElement[] = [];
  private createPacksButton: HTMLButtonElement | null = null;
  /** True while the once-per-session hint covers the pack box label. */
  private showSessionHint = false;
  private packTrigger: { path: string; type: NamePackType; sub?: CompoundGenerator } | null = null;
  private clearResultsSelection: () => void = () => {};
  private currentNamesText = "";
  public currentPackType: NamePackType = "breakdownPack";
  /** The loaded compound pack: parts with their titles, joining, frequencies and generators. */
  private currentCompound: NamesFileData | undefined = undefined;
  /** Place generators brief §2: the loaded place pack's generator; undefined for other packs. */
  private currentPlaceGenerator: PlaceGenerator | undefined = undefined;
  /** Place fixed parts brief §5: the loaded place pack's fixed-part keys, its template's included. */
  private currentPlaceParts: PlacePartKeys = {};
  private currentMixSources: MixSourceRef[] = [];
  /** §10: the loaded pack's sections (List/Breakdown), section options, and the chosen section. */
  private currentSectioned: SectionedNames | undefined = undefined;
  private sectionChoices: SectionOption[] = [];
  /** Compound brief §1: the chosen sentence option (the first heading on load) and whole-pack labels. */
  private sectionChoiceIndex = 0;
  private sectionLabelsShown = true;
  private sectionSentenceEl: HTMLElement | null = null;
  /** Place modules split brief §9.3: the saved sentence of a retired module's preset, shown as plain text. */
  private retiredPresetText: string | undefined;
  /** §7: set when the loaded pack's template couldn't be applied. */
  private currentTemplateError: string | undefined = undefined;
  /** Recipe packs: the loaded recipe, the session's etymology toggle, and the edit button. */
  private currentRecipePath: string | undefined = undefined;
  /** Presets brief §9: the loaded tribal preset note. */
  private currentPresetPath: string | undefined = undefined;
  private openPresetButton: HTMLButtonElement | null = null;
  private savePresetButton: HTMLButtonElement | null = null;
  private recipeEtymology: boolean | undefined = undefined;
  private generationCount = 25;
  private currentSeed: number | null = null;
  private seedLocked = false;
  private seedInputEl: HTMLInputElement | null = null;
  private seedLockButton: HTMLButtonElement | null = null;
  /**
   * Each module keeps its own results, seed, seed lock and status line; switching modules parks the
   * current set here and brings back the other module's. Session only.
   */
  private sectionViews = new Map<NameForgeSection, SectionView>();
  /** True when mounted into a host panel (Forge) rather than opened as a Modal. */
  private panelMode = false;
  private rootEl: HTMLElement | null = null;

  constructor(app: App, plugin: NameForgePluginLike, settings: NameForgeSettings = {}) {
    super(app);
    this.plugin = plugin;
    this.plugin.settings = { ...this.plugin.settings, ...settings };
  }

  /**
   * Mount the nameForge UI into a host container (storyForge Forge panel).
   * No Modal chrome / overlay — returns a disposer for the host.
   */
  static mountPanel(containerEl: HTMLElement, app: App, plugin: NameForgePluginLike): () => void {
    const ui = new NameForgeModal(app, plugin);
    ui.panelMode = true;
    ui.mount(containerEl);
    return () => ui.unmount();
  }

  onOpen() {
    this.modalEl.addClass("nameforge-main-modal");
    this.mount(this.contentEl);
  }

  onClose() {
    this.unmount();
  }

  private mount(root: HTMLElement) {
    this.rootEl = root;
    root.empty();
    root.addClass("nameforge-modal");
    if (this.panelMode) {
      root.addClass("nameforge-modal--panel");
    }

    // The selector boxes' hover is tracked here rather than with :hover, which can stay stuck on a
    // box after a pick; a pick clears it until the pointer next enters the box.
    const triggerOf = (evt: Event) => (evt.target as HTMLElement | null)?.closest?.(".nameforge-modal__pack-dropdown-trigger");
    root.addEventListener("mouseover", (evt) => triggerOf(evt)?.addClass("is-hovered"));
    root.addEventListener("mouseout", (evt) => triggerOf(evt)?.removeClass("is-hovered"));
    root.addEventListener("click", (evt) => {
      if (!(evt.target as HTMLElement | null)?.closest?.(".nameforge-modal__pack-dropdown-menu")) return;
      root.querySelectorAll(".nameforge-modal__pack-dropdown-trigger.is-hovered").forEach((el) => el.removeClass("is-hovered"));
    });

    const optionsList = root.createDiv({ cls: "nameforge-modal__options-list" });

    const createPacksRow = optionsList.createDiv({ cls: "nameforge-modal__option-row nameforge-modal__pack-row" });
    // The binder icon doubles as the section switcher's trigger, as in titleForge.
    const sectionTrigger = createPacksRow.createSpan({
      cls: "nameforge-modal__icon-decoration nameforge-modal__icon-decoration--lg nameforge-modal__icon-decoration--clickable",
      attr: { role: "button", tabindex: "0", "aria-label": "change section", title: "change section", "aria-expanded": "false" },
    });
    setIcon(sectionTrigger, SECTION_ICONS[this.activeSection]);
    sectionTrigger.addEventListener("click", () => this.toggleSectionMenu());
    sectionTrigger.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" || evt.key === " ") {
        evt.preventDefault();
        this.toggleSectionMenu();
      }
    });
    this.sectionTriggerEl = sectionTrigger;
    this.packDropdownEl = createPacksRow.createDiv({ cls: "nameforge-modal__pack-dropdown" });
    this.packDropdownTrigger = this.packDropdownEl.createEl("button", {
      cls: "nameforge-modal__pack-dropdown-trigger",
      attr: { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false" },
    });
    this.packDropdownIconEl = this.packDropdownTrigger.createSpan({ cls: "nameforge-modal__pack-dropdown-icon" });
    this.packDropdownLabelEl = this.packDropdownTrigger.createSpan({
      cls: "nameforge-modal__pack-dropdown-label",
      text: "No packs found",
    });
    this.packDropdownTrigger.addEventListener("click", (evt) => {
      evt.stopPropagation();
      void this.togglePackDropdown();
    });

    this.packDropdownMenuEl = this.packDropdownEl.createDiv({ cls: "nameforge-modal__pack-dropdown-menu" });
    this.packDropdownMenuEl.hide();
    if (!sessionHintShown) {
      sessionHintShown = true;
      this.showSessionHint = true;
      this.renderPackTrigger();
    }

    // The shape sections' option picker — regions for part 1, traditions for the colonial
    // sections — built from the pack dropdown's own box and menu.
    this.regionDropdownEl = createPacksRow.createDiv({ cls: "nameforge-modal__pack-dropdown" });
    this.regionTriggerEl = this.regionDropdownEl.createEl("button", {
      cls: "nameforge-modal__pack-dropdown-trigger",
      attr: { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false" },
    });
    this.regionLabelEl = this.regionTriggerEl.createSpan({ cls: "nameforge-modal__pack-dropdown-label" });
    this.regionTriggerEl.addEventListener("click", (evt) => {
      evt.stopPropagation();
      this.setRegionMenuOpen(!this.isRegionMenuOpen);
    });
    this.regionMenuEl = this.regionDropdownEl.createDiv({ cls: "nameforge-modal__pack-dropdown-menu" });
    this.regionMenuEl.hide();
    this.regionDropdownEl.hide();
    this.updateRegionLabel();

    // Stands in for the pack dropdown while a placeholder section is active — same box, no packs yet.
    this.sectionStubEl = createPacksRow.createDiv({ cls: "nameforge-modal__pack-dropdown nameforge-modal__section-stub" });
    const stubTrigger = this.sectionStubEl.createEl("button", {
      cls: "nameforge-modal__pack-dropdown-trigger",
      attr: { type: "button", "aria-disabled": "true" },
    });
    setIcon(stubTrigger.createSpan({ cls: "nameforge-modal__pack-dropdown-icon" }), ICON_PACKS);
    this.sectionStubLabelEl = stubTrigger.createSpan({ cls: "nameforge-modal__pack-dropdown-label" });
    this.sectionStubEl.hide();

    activeDocument.addEventListener("click", this.handlePackDropdownOutsideClick);
    if (!this.panelMode) {
      const createPacksButton = (this.createPacksButton = createPacksRow.createEl("button", {
        cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
        attr: { type: "button", title: "Create name packs" },
      }));
      setIcon(createPacksButton, ICON_CREATE_PACKS);
      createPacksButton.addEventListener("click", () => {
        new NameForgeEditorModal(this.app, this, "", "").open();
      });
    }
    // Presets brief §9: open the loaded tribal preset in tribal names.
    this.openPresetButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Open in tribes and kin groups" },
    });
    setIcon(this.openPresetButton, ICON_ADJUSTMENTS);
    this.openPresetButton.addEventListener("click", () => void this.openPresetInModule());
    this.openPresetButton.hide();
    // Presets brief §8.1: save the module's current setup as a preset.
    this.savePresetButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Save as preset" },
    });
    setIcon(this.savePresetButton, ICON_SAVE_PRESET);
    this.savePresetButton.addEventListener("click", () => void this.openSavePreset());
    this.savePresetButton.hide();

    // The colonial sections' tradition guide, in the slot the create-pack button keeps.
    this.guideButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Tradition guide" },
    });
    setIcon(this.guideButton, ICON_INFO);
    this.guideButton.addEventListener("click", () => {
      // Seas and coasts brief §12.1: hyperspace charts have a guide of their own.
      if (this.activeSection === "hyperspaceCharts") {
        new HyperspaceGuideModal(this.app).open();
        return;
      }
      const part = COLONIAL_SECTION_PART[this.activeSection];
      if (!part) return;
      new TraditionGuideModal(this.app, part, (id) => {
        this.selectedTradition[part] = id;
        this.updateRegionLabel();
      }).open();
    });
    this.guideButton.hide();

    // Land brief §8.1: river names' options, peoples from tribal names or as placeholders.
    this.riverOptionsButton = createPacksRow.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Options" },
    });
    setIcon(this.riverOptionsButton, ICON_ADJUSTMENTS);
    this.riverOptionsButton.addEventListener("click", (evt) => this.openRiverOptions(evt));
    this.riverOptionsButton.hide();

    // Land brief §6.1: biome and terrain, beside the guide button.
    this.landButton = new LandButton(createPacksRow, {
      state: () => {
        // Only colonial river names keep the button; every other module sets land in its sentence.
        const key = this.landKey();
        return key === "river" ? this.land(key) : undefined;
      },
      set: (state) => {
        const key = this.landKey();
        if (key) this.landStates[key] = state;
      },
      defaultLabel: () => this.landDefaultLabel(),
      terrain: () => this.landKey() !== "river",
      customBiomes: () => this.loadCustomBiomes(),
      onChange: () => this.renderContextRow(),
    });

    // A plain flow block under the pack row, not a floating overlay — same as titleForge's.
    this.sectionMenuEl = optionsList.createDiv({ cls: "nameforge-modal__section-menu" });
    this.sectionMenuEl.hide();

    // Compound brief §1: the pack's sections as a sentence, for packs that have `##` headings.
    this.sectionSentenceEl = optionsList.createDiv({ cls: "nameforge-modal__tribal-sentence nameforge-modal__section-sentence" });
    this.sectionSentenceEl.hide();

    this.buildSecondBox(optionsList);

    // Colonial context (frontier type or accommodation level), filled per section.
    this.contextRowEl = optionsList.createDiv({ cls: "nameforge-modal__toggle-panel nameforge-modal__context-toggle" });
    this.contextRowEl.hide();


    // One combined pill: the quantity box (40px) joined straight onto the top of the generate
    // button (48px). Where a module has no quantity choice, the button stands alone.
    const generatePill = optionsList.createDiv({ cls: "nameforge-modal__generate-pill" });
    this.generatePillEl = generatePill;
    // Name ageing's rows sit at the top of the same pill; they only show in that section.
    this.buildAgeingControls(generatePill);
    const quantityToggle = generatePill.createDiv({ cls: "nameforge-modal__toggle-panel nameforge-modal__quantity-toggle" });
    this.quantityToggleEl = quantityToggle;
    this.quantityButtons = [10, 15, 25, 50, 100].map((value) => {
      const button = quantityToggle.createEl("button", {
        cls: "nameforge-modal__toggle-button" + (value === this.generationCount ? " is-active" : ""),
        text: String(value),
      });
      button.setAttribute("aria-pressed", value === this.generationCount ? "true" : "false");
      button.addEventListener("click", () => {
        this.generationCount = value;
        this.updateQuantityButtons();
      });
      return button;
    });

    const generateButton = this.createIconButton(generatePill, ICON_DICE, "Generate names");
    this.generateButtonEl = generateButton;
    generateButton.addClass("nameforge-modal__generate-button");
    generateButton.addEventListener("click", () => {
      void this.generateSelectedCount();
    });
    generateButton.addEventListener("mouseenter", () => generatePill.addClass("is-generate-hover"));
    generateButton.addEventListener("mouseleave", () => generatePill.removeClass("is-generate-hover"));

    this.resultsEl = root.createDiv({ cls: "nameforge-modal__results" });
    this.statusEl = root.createDiv({ cls: "nameforge-modal__status" });
    this.renderResults([]);
    this.syncGeneratePill();

    void this.refreshPackDropdown();
  }

  private toggleSectionMenu() {
    this.setSectionMenuOpen(!this.isSectionMenuOpen);
  }

  /** Opens/closes the section switcher. While open, the is-section-menu-open class hides every
   * control between the pack row and the results (CSS only, so each control's own shown/hidden
   * state is untouched and comes straight back on close). --nf-section-menu-height is the net
   * change in the options list's height (measured, so gaps/margins in modal vs panel mode are
   * included) and may be negative: the results pane shrinks when the menu is taller than the
   * controls it replaces and grows when it's shorter, so the modal itself keeps its size. */
  private setSectionMenuOpen(open: boolean) {
    const menu = this.sectionMenuEl;
    if (!menu) return;
    this.isSectionMenuOpen = open;
    const optionsList = menu.parentElement;
    const before = optionsList?.offsetHeight ?? 0;
    if (open) {
      this.closePackDropdown();
      this.setRegionMenuOpen(false);
      this.renderSectionMenu();
    }
    menu.toggle(open);
    this.rootEl?.toggleClass("is-section-menu-open", open);
    const added = open ? (optionsList?.offsetHeight ?? 0) - before : 0;
    this.rootEl?.style.setProperty("--nf-section-menu-height", `${added}px`);
    this.sectionTriggerEl?.setAttribute("aria-expanded", String(open));
  }

  /** The section switcher, opened by clicking the binder icon — a port of titleForge's
   * renderSectionPicker. Rebuilt on each open so the active item's highlight is current. */
  private renderSectionMenu() {
    const menu = this.sectionMenuEl;
    if (!menu) return;
    menu.empty();
    const current = sectionGroup(this.activeSection) ?? this.activeSection;
    for (const entry of SWITCHER_ORDER) {
      const group = entry in SECTION_GROUPS ? (entry as SectionGroup) : undefined;
      const label = group ? GROUP_LABELS[group] : SECTION_LABELS[entry as NameForgeSection];
      const item = menu.createDiv({
        cls: "nameforge-modal__section-menu-item" + (entry === current ? " is-active" : ""),
        attr: { role: "button", tabindex: "0", "aria-label": label },
      });
      setIcon(item.createSpan({ cls: "nameforge-modal__section-menu-icon" }), group ? GROUP_ICONS[group] : SECTION_ICONS[entry as NameForgeSection]);
      item.createSpan({ text: label });
      // A group opens the module last used in it.
      const go = () => this.switchSection(group ? this.groupModule[group] : (entry as NameForgeSection));
      item.addEventListener("click", go);
      item.addEventListener("keydown", (evt) => {
        if (evt.key === "Enter" || evt.key === " ") {
          evt.preventDefault();
          go();
        }
      });
    }
  }

  /** Swaps only the box beside the section trigger — the pack dropdown on "markov", the region
   * dropdown on the shape sections, the placeholder box otherwise. Everything else is left as it is. */
  private switchSection(section: NameForgeSection) {
    // Prefill: leaving the markov generator with exactly one result selected carries it over.
    if (section === "nameAgeing" && this.activeSection === "markov") {
      const selected = this.resultsEl?.querySelectorAll("li.is-selected") ?? [];
      if (selected.length === 1 && this.ageingSourceInput) {
        this.ageingSourceInput.value = resultName(selected[0]);
      }
    }
    // Peoples and tongues §2.3: names selected in the results fill the typed box, and the source becomes names I type.
    if (section === "peoplesTongues" && this.activeSection !== "peoplesTongues" && !this.skipPeopleFill) {
      const selected = Array.from(this.resultsEl?.querySelectorAll("li.is-selected") ?? []).map(resultName).filter(Boolean);
      if (selected.length > 0) this.peopleState = { ...this.peopleState, source: "typed", names: selected.join("\n") };
    }
    this.setSectionMenuOpen(false);
    this.setRegionMenuOpen(false);
    this.setSecondBoxMenuOpen(false);
    this.swapSectionView(section);
    this.activeSection = section;
    const group = sectionGroup(section);
    if (group) this.groupModule[group] = section;
    this.packDropdownEl?.toggle(section === "markov");
    this.sectionSentenceEl?.toggle(section === "markov" && (this.sectionChoices.length > 0 || !!this.retiredPresetText));
    this.openPresetButton?.toggle(section === "markov" && (this.currentPackType === "tribalPreset" || this.currentPackType === "groupPreset" || this.currentPackType === "bynamePreset" || this.currentPackType === "vesselPreset" || this.currentPackType === "watersPreset" || this.currentPackType === "wildsPreset" || this.currentPackType === "realmPreset" || this.currentPackType === "routePreset" || this.currentPackType === "streetPreset" || this.currentPackType === "innPreset" || this.currentPackType === "buildingPreset" || this.currentPackType === "monumentPreset" || this.currentPackType === "kitPreset" || this.currentPackType === "eventPreset" || this.currentPackType === "moneyPreset" || this.currentPackType === "calendarPreset" || this.currentPackType === "skyPreset" || this.currentPackType === "thingPreset" || this.currentPackType === "peoplePreset" || this.currentPackType === "deityPreset" || (this.currentPackType === "recipePack" && !!this.settlementPreset)));
    // Pack creation belongs to the markov generator; elsewhere the button keeps its space so the
    // box beside the trigger stays the same size.
    const colonialPart = COLONIAL_SECTION_PART[section];
    this.createPacksButton?.toggleClass("is-placeholder", section !== "markov");
    // In the colonial sections the guide button takes the create button's slot instead.
    // Tribes and kin groups and the group-name modules set everything in their sentences.
    const tribal = section === "tribalNames" || !!familyForSection(section) || BYNAME_SECTIONS.includes(section) || VESSEL_SECTIONS.includes(section) || WATERS_SECTIONS.includes(section) || WILDS_LIKE_SECTIONS.includes(section) || section === "realms" || section === "peoplesTongues" || section === "routeNames" || section === "streetNames" || section === "innNames" || section === "buildingNames" || section === "monumentNames" || section === "settlementNames" || section === "settlementKit" || section === "eventNames" || section === "moneyNames" || section === "calendarNames" || section === "skyNames" || THING_SECTIONS.includes(section) || section === "deityNames" || section === "sacredPlaces";
    this.createPacksButton?.toggle(!colonialPart && !tribal);
    this.landButton?.refresh();
    this.guideButton?.toggle(!!colonialPart || section === "hyperspaceCharts");
    this.guideButton?.setAttribute("title", section === "hyperspaceCharts" ? "Hyperspace guide" : "Tradition guide");
    this.refreshSavePreset();
    this.clearSessionHint();
    const takeover = section === "nameTakeover";
    const river = section === "riverNames";
    this.regionDropdownEl?.toggle(!!group || river);
    // Grouped modules set everything else in their sentence.
    this.showSecondBox(river && this.riverSetting === "british");
    this.updateSecondBoxLabel();
    this.updateRegionLabel();
    this.renderContextRow();
    this.refreshRiverOptions();
    const ageing = section === "nameAgeing";
    // Settlement kit §5: the kit sets its own counts.
    this.syncGeneratePill();
    const action = ageing ? "Age" : takeover ? "Take over" : "Generate names";
    this.generateButtonEl?.setAttribute("title", action);
    this.generateButtonEl?.setAttribute("aria-label", action);
    if (ageing) void this.enterAgeingSection();
    if (takeover) void this.takeoverView.refresh();
    // The trigger wears the active section's icon, as titleForge's leading icon does.
    if (this.sectionTriggerEl) setIcon(this.sectionTriggerEl, SECTION_ICONS[section]);
    if (this.sectionStubLabelEl) this.sectionStubLabelEl.textContent = `${SECTION_LABELS[section]} — no packs yet`;
    this.sectionStubEl?.toggle(
      section !== "markov" && section !== "placeShapes" && !river && !colonialPart && section !== "nameAgeing" && !takeover && !tribal,
    );
  }

  /** Place names: whether Britain is chosen rather than British rivers or a world culture. */
  private placeIsBritain(): boolean {
    return this.worldCulture === PLACE_BRITAIN;
  }

  /** Place names: whether British river names are chosen. */
  private placeIsRivers(): boolean {
    return this.worldCulture === PLACE_BRITISH_RIVERS;
  }

  /** Place names: whether a world culture is chosen. */
  private placeIsWorld(): boolean {
    return !this.placeIsBritain() && !this.placeIsRivers();
  }

  /**
   * The box beneath the box beside the section trigger: the region for river names' British setting
   * (river brief §6.8), the takeover pack for name takeover. The same dropdown box as the one above,
   * given that box's measured left edge and width (alignSecondBox) so it sits exactly beneath it, 4px
   * below; the results box gives up its height so the modal keeps its size (showSecondBox).
   */
  private buildSecondBox(container: HTMLElement) {
    const row = (this.secondBoxRowEl = container.createDiv({ cls: "nameforge-modal__second-box" }));
    const dropdown = (this.secondBoxDropdownEl = row.createDiv({ cls: "nameforge-modal__pack-dropdown" }));
    const trigger = (this.secondBoxTriggerEl = dropdown.createEl("button", {
      cls: "nameforge-modal__pack-dropdown-trigger",
      attr: { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false" },
    }));
    this.secondBoxLabelEl = trigger.createSpan({ cls: "nameforge-modal__pack-dropdown-label" });
    const menu = dropdown.createDiv({ cls: "nameforge-modal__pack-dropdown-menu" });
    menu.hide();
    this.setSecondBoxMenuOpen = (open: boolean) => {
      this.isSecondBoxMenuOpen = open;
      if (open) {
        this.setRegionMenuOpen(false);
        this.renderSecondBoxMenu(menu);
      }
      menu.toggle(open);
      trigger.setAttribute("aria-expanded", String(open));
    };
    trigger.addEventListener("click", (evt) => {
      evt.stopPropagation();
      this.setSecondBoxMenuOpen(!this.isSecondBoxMenuOpen);
    });
    this.updateSecondBoxLabel();
    row.hide();
    // Re-align whenever the box above changes size (window resize, sidebar width).
    this.secondBoxObserver?.disconnect();
    this.secondBoxObserver = new ResizeObserver(() => this.alignSecondBox());
    if (this.regionDropdownEl) this.secondBoxObserver.observe(this.regionDropdownEl);
    this.secondBoxObserver.observe(row);
  }

  /** The second box's label and tooltip for the active module. */
  private updateSecondBoxLabel() {
    const label = this.secondBoxLabelEl;
    const trigger = this.secondBoxTriggerEl;
    if (!label || !trigger) return;
    const regionCode = this.activeSection === "placeShapes" ? this.selectedRegion : this.riverRegion;
    const region = PLACE_SHAPE_REGIONS.find((r) => r.code === regionCode);
    label.textContent = region?.label ?? "All Britain";
    trigger.setAttribute("title", `Region: ${region?.counties ?? "no regional weighting"}`);
  }

  /**
   * River names and place names' Britain: All Britain, then the regions. Place names' world cultures:
   * the culture's eras. Name takeover: the eligible takeover packs.
   */
  private renderSecondBoxMenu(menu: HTMLElement) {
    menu.empty();
    const choose = () => {
      this.updateSecondBoxLabel();
      this.setSecondBoxMenuOpen(false);
    };
    const options: { code: string | undefined; label: string; counties?: string }[] = [
      { code: undefined, label: "All Britain" },
      ...PLACE_SHAPE_REGIONS,
    ];
    const place = this.activeSection === "placeShapes";
    const current = place ? this.selectedRegion : this.riverRegion;
    for (const { code, label: text, counties } of options) {
      const item = menu.createEl("button", {
        cls: "nameforge-modal__pack-dropdown-item" + (code === current ? " is-active" : ""),
        attr: { type: "button", title: counties ?? "No regional weighting" },
      });
      item.createSpan({ cls: "nameforge-modal__pack-dropdown-label", text });
      item.addEventListener("click", () => {
        if (place) this.selectedRegion = code;
        else this.riverRegion = code;
        choose();
      });
    }
  }

  /**
   * Land brief §6.2: the active module's land key (per part for the colonial modules, per culture
   * for world place names), or undefined where there is no Land button.
   */
  private landKey(): string | undefined {
    const part = COLONIAL_SECTION_PART[this.activeSection];
    if (part) return `colonial:${part}`;
    if (this.activeSection === "tribalNames") return "tribal";
    if (this.activeSection === "riverNames") return this.riverSetting === "british" ? undefined : "river";
    if (this.activeSection === "placeShapes") {
      if (this.placeIsBritain()) return "britain";
      if (this.placeIsWorld()) return this.worldLandKey();
    }
    return undefined;
  }

  /** Stellar brief §12.3: the Interstellar era keeps its land under one key, shared by every culture. */
  private worldLandKey(): string | undefined {
    const era = findEra(findCulture(this.worldCulture), this.worldEras[this.worldCulture]);
    if (era.id === INTERSTELLAR_ERA) return "world:interstellar";
    return cultureUsesBiomes(this.worldCulture) ? `world:${this.worldCulture}` : undefined;
  }

  /** A module's land choice (session only). */
  private land(key: string): LandState {
    return this.landStates[key] ?? DEFAULT_LAND;
  }

  /** The module's default biome as the Land menu shows it. */
  private landDefaultLabel(): string {
    const key = this.landKey() ?? "";
    if (key === "britain") return BRITAIN.label;
    if (key === "tribal" || key.startsWith("world:")) return "Homeland";
    return "Unknown country";
  }

  /** Land brief §3: a land-driven batch, or undefined (with a status) when nothing fits. */
  private tryLand<T>(run: () => T): T | undefined {
    try {
      return run();
    } catch (error) {
      if (error instanceof Error && /^No eligible/.test(error.message)) {
        this.setStatus("No place names fit this biome and terrain.");
        return undefined;
      }
      throw error;
    }
  }

  /**
   * Land brief §9.5: the user's biome packs in the names folder, resolved (base chains merged),
   * cached by the files' modification times.
   */
  public async loadCustomBiomes(): Promise<Biome[]> {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    const files = (folder?.children ?? []).filter((c): c is TFile => c instanceof TFile && c.extension === "md");
    const stamp = files.map((f) => `${f.path}:${f.stat.mtime}`).join("|");
    if (stamp === this.biomeStamp) return this.customBiomes;
    const sources: BiomePackSource[] = [];
    const notes: NoteName[] = [];
    for (const file of files) {
      try {
        const content = await this.app.vault.cachedRead(file);
        notes.push({ path: file.path, basename: file.basename, packName: packNameOfNote(content) });
        if (isBiomePackContent(content)) sources.push({ path: file.path, content });
      } catch {
        continue;
      }
    }
    const { biomes, problems } = resolveBiomePacks(sources);
    this.customBiomes = biomes;
    this.biomeProblems = problems;
    this.folderNotes = notes;
    this.biomeStamp = stamp;
    this.reportFolderClashes();
    return biomes;
  }

  /** The names folder's notes as last loaded, for the name checks (pack names and biome marks brief §2). */
  private folderNotes: NoteName[] = [];

  /** §2.2: the clashes already in the folder, named once per session in the status line. Never changes a note. */
  private reportFolderClashes() {
    const catalogue = biomeCatalogue(this.customBiomes);
    const messages = folderNameProblems(this.folderNotes, [...catalogue.all, ...catalogue.space]);
    const fresh = messages.filter((m) => !shownFolderClashes.has(m));
    if (fresh.length === 0) return;
    for (const m of fresh) shownFolderClashes.add(m);
    this.setStatus(fresh.join(" "));
  }

  /**
   * A new note's name, or undefined after saying why not in the status line: empty, "nameForge", or
   * the name of a note already in the folder (the note being edited may keep its own name).
   */
  public nameProblemNow(raw: string, editingPath?: string): string | undefined {
    return newNameProblem(raw, this.folderNotes, editingPath);
  }

  public async checkNewName(raw: string | undefined, editingPath?: string): Promise<string | undefined> {
    await this.loadCustomBiomes();
    const problem = newNameProblem(raw, this.folderNotes, editingPath);
    if (problem) {
      this.setStatus(problem);
      return undefined;
    }
    return raw!.trim();
  }

  /** The biome packs as last loaded. */
  public customBiomesCache(): Biome[] {
    return this.customBiomes;
  }

  private catalogueCache: { biomes: Biome[]; catalogue: BiomeCatalogue } | undefined;

  /** Reads the biome packs again and redraws the sentence if they changed, so a menu never offers a stale list. */
  private refreshBiomes() {
    const before = this.customBiomes;
    void this.loadCustomBiomes().then((now) => {
      if (now !== before) this.renderContextRow();
    });
  }

  /** Wizard retirement brief §5.1: every biome list and lookup, over the packs as last loaded (rebuilt only when they are). */
  public catalogue(): BiomeCatalogue {
    // With no packs it is the built-ins catalogue itself, so the engines' pools are shared with every other caller.
    if (this.catalogueCache?.biomes !== this.customBiomes) this.catalogueCache = { biomes: this.customBiomes, catalogue: this.customBiomes.length === 0 ? BUILT_IN_BIOMES : biomeCatalogue(this.customBiomes) };
    return this.catalogueCache.catalogue;
  }

  /**
   * The catalogue a run passes to its engine: the packs freshly loaded, their `//` pack lines resolved
   * to draws (engines never read the vault), so a pack that replaces a built-in works wherever that
   * built-in is used, including the defaults inside engines.
   */
  public async readyCatalogue(): Promise<BiomeCatalogue> {
    const custom = await this.loadCustomBiomes();
    if (!custom.some((b) => b.custom && b.packLines && !b.packDraws)) return this.catalogue();
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    const ready = await Promise.all(custom.map((b) => (b.custom && b.packLines && !b.packDraws ? host.withPackDraws(b, b.custom.path) : b)));
    return biomeCatalogue(ready);
  }

  /** A biome for a generator: a pack's `//` lines resolved to draws; built-ins unchanged. */
  private async readyBiome(biome: Biome | undefined): Promise<Biome | undefined> {
    if (!biome?.custom || !biome.packLines || biome.packDraws) return biome;
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    return host.withPackDraws(biome, biome.custom.path);
  }

  /** Gives the region box the setting box's exact left edge and width. */
  private alignSecondBox() {
    const row = this.secondBoxRowEl;
    const box = this.secondBoxDropdownEl;
    const setting = this.regionDropdownEl;
    if (!row || !box || !setting || !row.isShown() || !setting.isShown()) return;
    const rowRect = row.getBoundingClientRect();
    const settingRect = setting.getBoundingClientRect();
    box.setCssStyles({ marginLeft: `${settingRect.left - rowRect.left}px`, width: `${settingRect.width}px` });
  }

  /**
   * Shows the region row (British setting only) and aligns it. The modal keeps its size: the results
   * box gives up exactly the height the row adds (measured), via --nf-second-box-height.
   */
  private showSecondBox(show: boolean) {
    const row = this.secondBoxRowEl;
    if (!row) return;
    const optionsList = row.parentElement;
    const wasShown = row.isShown();
    const before = optionsList?.offsetHeight ?? 0;
    row.toggle(show);
    if (show && !wasShown) {
      const added = Math.max(0, (optionsList?.offsetHeight ?? 0) - before);
      this.rootEl?.setCssProps({ "--nf-second-box-height": `${added}px` });
    }
    if (!show) this.rootEl?.setCssProps({ "--nf-second-box-height": "0px" });
    this.rootEl?.toggleClass("is-second-box-open", show);
    if (show) this.alignSecondBox();
  }

  private setRegionMenuOpen(open: boolean) {
    this.isRegionMenuOpen = open;
    if (open) {
      this.setSecondBoxMenuOpen(false);
      this.closePackDropdown();
      this.renderRegionMenu();
    }
    this.regionMenuEl?.toggle(open);
    this.regionTriggerEl?.setAttribute("aria-expanded", String(open));
  }

  /** Part 1 sections: All Britain, then the regions, with historic counties as tooltips.
   * Colonial sections: General, then every tradition; ones not in this part are greyed out. */
  private renderRegionMenu() {
    const menu = this.regionMenuEl;
    if (!menu) return;
    menu.empty();
    const group = sectionGroup(this.activeSection);
    if (group) {
      for (const section of SECTION_GROUPS[group]) {
        const item = menu.createEl("button", {
          cls: "nameforge-modal__pack-dropdown-item" + (section === this.activeSection ? " is-active" : ""),
          attr: { type: "button" },
        });
        setIcon(item.createSpan({ cls: "nameforge-modal__section-menu-icon" }), SECTION_ICONS[section]);
        item.createSpan({ cls: "nameforge-modal__pack-dropdown-label", text: moduleLabel(section) });
        item.addEventListener("click", () => this.switchSection(section));
      }
      return;
    }
    if (this.activeSection === "riverNames") {
      for (const setting of RIVER_SETTINGS) {
        const item = menu.createEl("button", {
          cls: "nameforge-modal__pack-dropdown-item" + (setting.id === this.riverSetting ? " is-active" : ""),
          attr: { type: "button" },
        });
        item.createSpan({ cls: "nameforge-modal__pack-dropdown-label", text: setting.label });
        item.addEventListener("click", () => {
          this.riverSetting = setting.id;
          this.showSecondBox(setting.id === "british");
          this.landButton?.refresh();
          this.updateRegionLabel();
          this.setRegionMenuOpen(false);
        });
      }
      return;
    }
  }

  private updateRegionLabel() {
    if (sectionGroup(this.activeSection)) {
      if (this.regionLabelEl) this.regionLabelEl.textContent = moduleLabel(this.activeSection);
      this.regionTriggerEl?.setAttribute("title", "Module");
      this.renderContextRow();
      return;
    }
    if (this.activeSection === "riverNames") {
      if (this.regionLabelEl) this.regionLabelEl.textContent = RIVER_SETTINGS.find((s) => s.id === this.riverSetting)!.label;
      this.regionTriggerEl?.setAttribute("title", "Setting: British rivers, or New Land or Established colonial rivers");
      return;
    }
  }

  /** The sentence row: tribal names and every grouped module set their choices in a sentence. */
  private renderContextRow() {
    const row = this.contextRowEl;
    if (!row) return;
    row.empty();
    const section = this.activeSection;
    const sentenced = section === "tribalNames" || !!sectionGroup(section);
    const groupFamily = familyForSection(section);
    row.toggleClass("is-sentence", sentenced);
    row.toggle(sentenced);
    this.refreshSavePreset();
    if (section === "tribalNames") this.renderTribalSentence(row);
    else if (groupFamily) this.renderGroupSentence(row, groupFamily);
    else if (BYNAME_SECTIONS.includes(section)) this.renderBynameSentence(row, section as BynameModule);
    else if (VESSEL_SECTIONS.includes(section)) this.renderVesselSentence(row, section as VesselModule);
    else if (WATERS_SECTIONS.includes(section)) this.renderWatersSentence(row, section as WatersModule);
    else if (WILDS_LIKE_SECTIONS.includes(section)) this.renderWildsSentence(row, section as WildsLikeModule);
    else if (section === "realms") this.renderRealmSentence(row);
    else if (section === "peoplesTongues") this.renderPeopleSentence(row);
    else if (section === "routeNames") this.renderRouteSentence(row);
    else if (section === "streetNames") this.renderStreetSentence(row);
    else if (section === "innNames") this.renderInnSentence(row);
    else if (section === "buildingNames") this.renderBuildingSentence(row);
    else if (section === "monumentNames") this.renderMonumentSentence(row);
    else if (section === "settlementNames") this.renderSettlementSentence(row);
    else if (section === "settlementKit") this.renderKitSentence(row);
    else if (section === "eventNames") this.renderEventSentence(row);
    else if (section === "moneyNames") this.renderMoneySentence(row);
    else if (section === "calendarNames" || section === "skyNames") this.renderTimeSentence(row, section);
    else if (THING_SECTIONS.includes(section)) this.renderThingSentence(row, thingModuleOfSection(section)!);
    else if (section === "deityNames") this.renderDeitySentence(row);
    else if (section === "sacredPlaces") this.renderSacredPlaceSentence(row);
    else if (section === "placeShapes") this.renderNativeSentence(row);
    else if (COLONIAL_SECTION_PART[section]) this.renderColonialSentence(row, COLONIAL_SECTION_PART[section]);
    else if (section === "nameAgeing") this.renderAgeingSentence(row);
    else if (section === "nameTakeover") this.renderTakeoverSentence(row);
    this.syncPillSpacing();
  }

  /** Shows the quantity box where the module has a quantity choice and squares the button's top
   * corners to match. Runs at mount too, so the first open is right before any section switch.
   * Decided from the section, not from layout: the pill may not be attached yet. */
  private syncGeneratePill() {
    // Settlement kit §5: the kit sets its own counts.
    const ageing = this.activeSection === "nameAgeing";
    const quantity = !ageing && this.activeSection !== "settlementKit";
    this.quantityToggleEl?.toggle(quantity);
    // Ageing swaps in its own 1–5 quantity row under the name and age row.
    this.ageingControlsEl?.toggle(ageing);
    this.ageingQuantityEl?.toggle(ageing);
    this.generatePillEl?.toggleClass("has-quantity", quantity || ageing);
    this.syncPillSpacing();
  }

  /** The sentence sits 12px above the generate pill when nothing comes between them (ageing's
   * controls do). */
  private syncPillSpacing() {
    const row = this.contextRowEl;
    const notAgeing = this.activeSection !== "nameAgeing";
    const rowJoined = !!row && row.hasClass("is-sentence") && notAgeing;
    // The markov generator's "Use the ‹list› names" sentence is the one above the pill there.
    const listEl = this.sectionSentenceEl;
    const listJoined = !rowJoined && !!listEl && notAgeing && this.activeSection === "markov" && listEl.isShown();
    row?.toggleClass("is-before-pill", rowJoined);
    listEl?.toggleClass("is-before-pill", listJoined);
    this.generatePillEl?.toggleClass("is-after-sentence", rowJoined || listJoined);
  }

  /** A sentence link that opens a menu of choices; choosing re-renders the sentence. */
  private sentenceLink(
    sentence: HTMLElement,
    text: string,
    title: string,
    choices: () => SentenceChoice[] | Promise<SentenceChoice[]>,
    current: string | undefined,
    choose: (id: string | undefined) => void,
    muted = false,
  ) {
    const a = sentence.createEl("a", { cls: `nameforge-recipe-editor__sentence-link${muted ? " nameforge-sentence-link--muted" : ""}`, text, attr: { href: "#", role: "button", title } });
    a.addEventListener("click", (event) => {
      event.preventDefault();
      void (async () => {
      const menu = new Menu();
      const list = await choices();
      if (list.length === 0) menu.addItem((item) => item.setTitle("No packs found").setDisabled(true));
      for (const c of list) {
        if (c.heading) {
          menu.addSeparator();
          menu.addItem((item) => {
            item.setTitle(c.heading!).setDisabled(true);
            // Stellar brief §5.10: the Space heading's tooltip.
            if (c.headingTip) (item as unknown as { dom?: HTMLElement }).dom?.setAttribute("aria-label", c.headingTip);
          });
        }
        menu.addItem((item) => {
          item
            .setTitle(c.label)
            .setChecked(c.id === current)
            .onClick(() => {
              choose(c.id);
              this.updateRegionLabel();
              this.renderContextRow();
            });
          if (c.tip) (item as unknown as { dom?: HTMLElement }).dom?.setAttribute("aria-label", c.tip);
        });
      }
      menu.showAtMouseEvent(event);
      })();
    });
  }

  /**
   * Stellar brief §12.3: the Interstellar era's land clause. "‹all of space›" until a space biome is chosen; then
   * "‹all› of ‹a sector›" or "‹the belts› of ‹a star system›". No earthly biomes and no Homeland.
   */
  private spaceClause(sentence: HTMLElement, key: string) {
    const land = this.land(key);
    const biome = this.catalogue().find(land.biome);
    const space = biome?.space ? biome : undefined;
    const allOfSpace: SentenceChoice = { id: undefined, label: "all of space", title: "Each name is drawn at a scale of its own: a planet's moons, a star system, the local stars, a sector or the galaxy" };
    if (!space) {
      this.sentenceLink(
        sentence,
        "all of space",
        allOfSpace.title ?? "",
        () => [allOfSpace, ...this.catalogue().space.map((b): SentenceChoice => ({ id: b.id, label: `all of ${b.phrase}`, title: b.guide }))],
        undefined,
        (id) => (this.landStates[key] = { biome: id, terrain: "any" }),
      );
      return;
    }
    const terrains = availableTerrains(space);
    this.sentenceLink(
      sentence,
      land.terrain === "any" ? "all" : terrainPhrase(land.terrain, this.customBiomes),
      "Terrain: the kind of space being named",
      () => [{ id: "any", label: "all" }, ...terrains.map((t) => ({ id: t.id, label: terrainPhrase(t.id, this.customBiomes) }))],
      land.terrain,
      (id) => (this.landStates[key] = { ...this.land(key), terrain: id ?? "any" }),
    );
    sentence.appendText(" of ");
    this.sentenceLink(
      sentence,
      space.phrase,
      space.guide,
      () => [{ ...allOfSpace, label: "all of space" }, ...this.catalogue().space.map((b): SentenceChoice => ({ id: b.id, label: b.phrase, title: b.guide }))],
      space.id,
      (id) => (this.landStates[key] = { biome: id, terrain: id === space.id ? this.land(key).terrain : "any" }),
    );
  }

  /** "…set in ‹any part› of ‹unknown country›": the land phrases for a module's land key. */
  private landClause(sentence: HTMLElement, key: string, defaultPhrase: string, part: "organic" | "new-land" | "established", britainAsDefault: boolean) {
    const land = this.land(key);
    const biome = this.catalogue().find(land.biome);
    const terrains = biome ? availableTerrains(biome) : TERRAIN_CHOICES.filter((t) => t.id !== "any");
    // Stellar brief §5.2: under a space biome, Any terrain reads "all of a sector".
    const spaceLand = !!biome?.space && part !== "organic";
    const anyText = spaceLand ? "all" : "any part";
    this.sentenceLink(
      sentence,
      land.terrain === "any" ? anyText : terrainPhrase(land.terrain, this.customBiomes),
      "Terrain: the kind of land being named",
      () => [{ id: "any", label: anyText }, ...terrains.map((t) => ({ id: t.id, label: terrainPhrase(t.id, this.customBiomes) }))],
      land.terrain,
      (id) => (this.landStates[key] = { ...this.land(key), terrain: id ?? "any" }),
    );
    sentence.appendText(" of ");
    this.sentenceLink(
      sentence,
      biome ? biomePhrase(land.biome, part, this.customBiomes) : defaultPhrase,
      biomeLinkTitle(biome, "Biome: the plants, wildlife, ground and seasons"),
      async () => {
        await this.loadCustomBiomes();
        const catalogue = this.catalogue();
        // Stellar brief §5.1: exploration and expansion list the space biomes last, under a Space heading.
        const space = part !== "organic" && key.includes("colonial:") ? catalogue.space.map((b, i): SentenceChoice => ({ id: b.id, label: b.phrase, title: b.guide, ...(i === 0 ? { heading: "Space", headingTip: SPACE_HEADING_TIP } : {}) })) : [];
        return [
          { id: undefined, label: defaultPhrase },
          ...landClauseBiomeItems(catalogue, britainAsDefault),
          ...space,
        ];
      },
      land.biome,
      (id) => {
        // A biome without the current terrain resets it to Any (Land brief §2.7).
        const current = this.land(key);
        const next = this.catalogue().find(id);
        const keep = !next || current.terrain === "any" || availableTerrains(next).some((t) => t.id === current.terrain);
        this.landStates[key] = { biome: id, terrain: keep ? current.terrain : "any" };
      },
    );
  }

  /**
   * Native place names: "‹British› place names from ‹all of Britain›, set in ‹any part› of ‹Britain›",
   * "‹British river› names from ‹all of Britain›", "‹Chinese› place names from the ‹Imperial› era, set in…".
   */
  private renderNativeSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const cultures: SentenceChoice[] = [
      { id: PLACE_BRITAIN, label: "British" },
      { id: PLACE_BRITISH_RIVERS, label: "British river" },
      ...WORLD_CULTURES.map((c) => ({ id: c.id, label: c.label, title: c.guide })),
    ];
    const culture = cultures.find((c) => c.id === this.worldCulture) ?? cultures[0];
    this.sentenceLink(sentence, culture.label, "Culture", () => cultures, this.worldCulture, (id) => {
      this.worldCulture = id ?? PLACE_BRITAIN;
      this.refreshRiverOptions();
    });
    if (this.placeIsRivers()) {
      sentence.appendText(" names from ");
      this.regionLink(sentence, this.selectedRegion, (id) => (this.selectedRegion = id));
      return;
    }
    this.nativeClauses(sentence, {
      britain: this.placeIsBritain(),
      cultureId: this.worldCulture,
      eras: this.worldEras,
      region: this.selectedRegion,
      setRegion: (id) => (this.selectedRegion = id),
      words: " place names",
      land: PLACE_LAND_KEYS,
    });
    // Wizard retirement brief §3.1: slot choices for British only; the world cultures don't run through the slots.
    if (this.placeIsBritain()) this.renderSlotChoices(row, sentence, "organic", () => this.placeSlots, (next) => (this.placeSlots = next));
  }

  /**
   * Wizard retirement brief §3.2: the closing "with ‹placeholders› for names" link on the main
   * sentence and, with names chosen per slot, the second sentence under it, one link per slot.
   */
  private renderSlotChoices(row: HTMLElement, sentence: HTMLElement, part: SlotPart, get: () => SlotSources, set: (next: SlotSources) => void, people = false) {
    const draw = (el: HTMLElement, segments: SlotSegment[], choose: (field: string, id: string | undefined) => void) => {
      for (const segment of segments) {
        if (typeof segment === "string") {
          el.appendText(segment);
          continue;
        }
        const choices =
          segment.field === "names"
            ? () => segment.choices
            : async () => slotChoiceMenu(part, segment.field, { ...(await this.loadSlotFolderOptions()), people });
        this.sentenceLink(el, segment.text, segment.title, choices, segment.current, (id) => choose(segment.field, id));
      }
    };
    draw(sentence, namesClosing(get(), people), (_field, id) => {
      set(chooseNames(get(), id));
      if (get().names === "perSlot") void this.loadSlotFolderOptions().then(() => this.renderContextRow());
    });
    if (get().names === "perSlot" && !this.slotFolderLoaded) void this.loadSlotFolderOptions().then(() => this.renderContextRow());
    const second = slotSentence(part, get(), { ...this.slotFolderOptions, people });
    if (!second) return;
    const line = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    draw(line, second, (field, id) => set(chooseSlotSource(get(), part, field, id)));
  }

  /** The name packs and word lists in the names folder, for the slot menus (read fresh whenever a menu opens). */
  private async loadSlotFolderOptions(): Promise<SlotFolderOptions> {
    const packs = (await this.loadBynamePacks()).map((p) => p.name);
    const lists: string[] = [];
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    for (const child of folder?.children ?? []) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      try {
        if (isWordListContent(await this.app.vault.cachedRead(child))) lists.push(child.basename);
      } catch {
        continue;
      }
    }
    this.slotFolderOptions = { packs, lists: lists.sort((a, b) => a.localeCompare(b)) };
    this.slotFolderLoaded = true;
    return this.slotFolderOptions;
  }

  /**
   * Wizard retirement brief §3.5: the sentence's slot sources resolved into the engine's slots by the
   * recipe host, with its notices. On placeholders it maps nothing, exactly as before.
   */
  private async resolveSlotSources(part: SlotPart, sources: SlotSources, recipe: RecipeSettings): Promise<{ slots: Record<string, ResolvedSlot>; notices: string[] }> {
    if (!usesOwnNames(part, sources)) return { slots: {}, notices: [] };
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    const slots = await host.resolveSlotSources(recipe, part, sources, `${normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER)}/`);
    return { slots, notices: host.getNotices() };
  }

  /** The region link: "‹all of Britain›", "‹the North›". */
  private regionLink(sentence: HTMLElement, region: string | undefined, set: (id: string | undefined) => void) {
    const regions: SentenceChoice[] = [{ id: undefined, label: "all of Britain" }, ...PLACE_SHAPE_REGIONS.map((r) => ({ id: r.code, label: regionPhrase(r.code), title: r.counties }))];
    this.sentenceLink(sentence, regionPhrase(region), "Region: weights the names towards it", () => regions, region, set);
  }

  /**
   * What follows the culture link, shared by native place names and settlement names (urban brief §3):
   * British "from ‹region›, set in ‹land›"; a world culture "from the ‹era› era, set in ‹land›".
   * `words` is " place names" for place names and nothing for settlement names.
   */
  private nativeClauses(
    sentence: HTMLElement,
    o: { britain: boolean; cultureId: string; eras: Record<string, string>; region: string | undefined; setRegion: (id: string | undefined) => void; words: string; land: NativeLandKeys },
  ) {
    if (o.britain) {
      sentence.appendText(`${o.words} from `);
      this.regionLink(sentence, o.region, o.setRegion);
      sentence.appendText(", set in ");
      this.landClause(sentence, o.land.britain, BRITAIN.phrase, "organic", true);
      return;
    }
    sentence.appendText(o.words);
    const world = findCulture(o.cultureId);
    if (world.eras.length > 1) {
      const era = findEra(world, o.eras[world.id]);
      sentence.appendText(" from the ");
      this.sentenceLink(
        sentence,
        era.label,
        era.guide ?? "Era",
        () => world.eras.map((e) => ({ id: e.id, label: e.label, title: e.guide })),
        era.id,
        (id) => {
          if (id) o.eras[world.id] = id;
        },
      );
      sentence.appendText(" era");
    }
    const worldEra = findEra(world, o.eras[world.id]);
    if (!eraUsesLand(world.id, worldEra.id)) return;
    sentence.appendText(", set in ");
    if (worldEra.id === INTERSTELLAR_ERA) {
      this.spaceClause(sentence, o.land.interstellar);
      return;
    }
    this.landClause(sentence, o.land.world(world.id), "their homeland", "new-land", false);
  }

  /**
   * Exploration and expansion, read like the wizard's sentences: "‹General explorers› in ‹wild and
   * unsettled lands› across ‹any part› of ‹unknown country›", "‹General incomers› who are ‹ruling over
   * the locals› across…".
   */
  private renderColonialSentence(row: HTMLElement, part: ColonialPart) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    this.colonialClauses(sentence, part, {
      tradition: this.selectedTradition[part],
      setTradition: (id) => (this.selectedTradition[part] = id),
      context: this.selectedContext[part],
      setContext: (id) => (this.selectedContext[part] = id),
      aliens: this.colonialAliens[part],
      setAliens: (on) => (this.colonialAliens[part] = on),
      landKey: `colonial:${part}`,
    });
    // Wizard retirement brief §3.1: slot choices in all of both modules' settings.
    this.renderSlotChoices(row, sentence, slotPartOf(part), () => this.colonialSlots[part], (next) => (this.colonialSlots[part] = next));
  }

  /** Exploration's and expansion's clauses, shared with settlement names (urban brief §3). */
  private colonialClauses(
    sentence: HTMLElement,
    part: ColonialPart,
    o: {
      tradition: string | undefined;
      setTradition: (id: string | undefined) => void;
      context: string | undefined;
      setContext: (id: string | undefined) => void;
      aliens: boolean;
      setAliens: (on: boolean) => void;
      landKey: string;
    },
  ) {
    const phrase = part === "2" ? explorersPhrase : incomersPhrase;
    const tradition = COLONIAL_TRADITIONS.find((t) => t.id === (o.tradition ?? "general"))!;
    this.sentenceLink(
      sentence,
      phrase(tradition.id, tradition.label),
      tradition.guide,
      () => COLONIAL_TRADITIONS.filter((t) => isTraditionAvailable(t.id, part)).map((t) => ({ id: t.id, label: phrase(t.id, t.label), title: t.guide })),
      tradition.id,
      (id) => o.setTradition(id === "general" ? undefined : id),
    );
    sentence.appendText(part === "2" ? " in " : " who are ");
    const spaceBiome = this.catalogue().find(this.land(o.landKey).biome)?.space;
    const contexts = contextPhrasesFor(part, !!spaceBiome).filter(([id]) => colonialContexts(part).some((c) => c.id === id));
    const context = contexts.find(([id]) => id === o.context) ?? contexts[0];
    this.sentenceLink(
      sentence,
      context[1],
      colonialContexts(part).find((c) => c.id === context[0])?.label ?? "",
      () => contexts.map(([id, text]) => ({ id, label: text })),
      context[0],
      o.setContext,
    );
    sentence.appendText(" across ");
    this.landClause(sentence, o.landKey, UNKNOWN_COUNTRY, part === "2" ? "new-land" : "established", false);
    // Stellar brief §5.8: alien life, under a space biome only.
    if (spaceBiome) {
      sentence.appendText(", with ");
      this.sentenceLink(
        sentence,
        ALIEN_CHOICES[o.aliens ? 1 : 0].label,
        "Alien life: whether native-people and local-god slots name aliens, and half of native places become alien places",
        () => ALIEN_CHOICES.map((c) => ({ id: c.id, label: c.label })),
        o.aliens ? "on" : "off",
        (id) => o.setAliens(id === "on"),
      );
    }
  }

  /**
   * Settlement names (urban brief §3): "‹Village› names, ‹in new lands›: ‹General explorers› in ‹wild and
   * unsettled lands› across ‹any part› of ‹unknown country›". After the colon, the source module's own clauses.
   */
  private renderSettlementSentence(row: HTMLElement) {
    const s = this.settlementState;
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const size = sizeChoices().find((c) => c.id === s.size) ?? sizeChoices()[0];
    this.sentenceLink(
      sentence,
      size.label,
      "Size: steers the names towards a hamlet, village, town, city or great city",
      () => sizeChoices().map((c) => ({ id: c.id, label: c.label })),
      s.size,
      (id) => (s.size = (id as SizeKey | undefined) ?? "any"),
    );
    sentence.appendText(" names, ");
    this.sentenceLink(
      sentence,
      settingLabel(s.setting),
      "Setting: native place names, exploration into new lands, or expansion into settled lands",
      () => SETTLEMENT_SETTINGS.map((c) => ({ id: c.id, label: c.label })),
      s.setting,
      (id) => (s.setting = (id as SettlementSetting | undefined) ?? "native"),
    );
    sentence.appendText(": ");
    if (s.setting === "native") {
      const cultures: SentenceChoice[] = [{ id: PLACE_BRITAIN, label: "British" }, ...WORLD_CULTURES.map((c) => ({ id: c.id, label: c.label, title: c.guide }))];
      const culture = cultures.find((c) => c.id === s.culture) ?? cultures[0];
      this.sentenceLink(sentence, culture.label, "Culture", () => cultures, s.culture, (id) => (s.culture = id ?? PLACE_BRITAIN));
      this.renderSettlementMix(sentence, culture.label, cultures);
      this.nativeClauses(sentence, {
        britain: culture.id === PLACE_BRITAIN,
        cultureId: s.culture,
        eras: s.eras,
        region: s.region,
        setRegion: (id) => (s.region = id),
        words: "",
        land: SETTLEMENT_LAND_KEYS,
      });
      // The world cultures don't run through the names engine's slots: British only.
      if (culture.id === PLACE_BRITAIN) this.renderSlotChoices(row, sentence, "organic", () => s.slots.native, (next) => (s.slots.native = next), true);
      return;
    }
    const part: ColonialPart = s.setting === "new-lands" ? "2" : "2a";
    this.colonialClauses(sentence, part, {
      tradition: s.tradition[part],
      setTradition: (id) => (s.tradition[part] = id),
      context: s.context[part],
      setContext: (id) => (s.context[part] = id),
      aliens: s.aliens[part],
      setAliens: (on) => (s.aliens[part] = on),
      landKey: `settlement:colonial:${part}`,
    });
    this.renderSettlementMix(sentence, "British", [{ id: PLACE_BRITAIN, label: "British" }, ...WORLD_CULTURES.map((c) => ({ id: c.id, label: c.label, title: c.guide }))]);
    this.renderSlotChoices(row, sentence, slotPartOf(part), () => s.slots[s.setting], (next) => (s.slots[s.setting] = next), true);
  }

  /** Brief 8 §21.3 and §23.5: the mix switch (and, mixed, the dials' clause) at the end of the settlement names culture clause. */
  private renderSettlementMix(sentence: HTMLElement, cultureLabel: string, cultures: SentenceChoice[]) {
    const s = this.settlementState;
    // §26.2: the extras link comes first here (this sentence is built by the modal, with no feature words of its own to follow).
    for (const seg of extrasSegments({ extras: s.extras }, offeredExtras("settlement"))) {
      if (typeof seg === "string") { sentence.appendText(seg); continue; }
      this.sentenceLink(sentence, seg.text, seg.title, () => seg.choices, seg.current, (id) => { s.extras = chooseMix({ extras: s.extras }, seg.field, id).extras; }, !!seg.muted);
    }
    sentence.appendText(", ");
    for (const seg of mixClauseFor({ culture: s.culture, mixed: s.mixed, dials: s.dials }, { text: cultureLabel, choices: cultures.map((c) => ({ id: c.id, label: c.label })) }, this.catalogue())) {
      if (typeof seg === "string") {
        sentence.appendText(seg);
        continue;
      }
      this.sentenceLink(sentence, seg.text, seg.title, () => seg.choices, seg.current, (id) => {
        const next = chooseMix({ mixed: s.mixed, dials: s.dials }, seg.field, id);
        s.mixed = next.mixed;
        s.dials = next.dials;
      }, !!seg.muted);
    }
  }

  /** Whether the settlement names setup can be saved as a preset: British, in new lands or in settled lands (urban brief §8). */
  private settlementPresetable(): boolean {
    const s = this.settlementState;
    return s.setting !== "native" || s.culture === PLACE_BRITAIN;
  }

  /**
   * Urban brief §3, §8: settlement names, run through the source module's engine with the size.
   * History: "settlement names · ‹size› · ‹the source module's label without its base name›".
   */
  private async runSettlementNames() {
    const s = this.settlementState;
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const catalogue = await this.readyCatalogue();
    let options: SettlementNamesOptions;
    let tail: string;
    // Wizard retirement brief §3.1: slot sources for British, new lands and settled lands; the world cultures keep placeholders.
    const sourcePart: SlotPart | undefined = s.setting === "native" ? (s.culture === PLACE_BRITAIN ? "organic" : undefined) : slotPartOf(s.setting === "new-lands" ? "2" : "2a");
    const sources = s.slots[s.setting];
    const own = sourcePart
      ? await this.resolveSlotSources(
          sourcePart,
          sources,
          sourcePart === "organic" ? britishPlaceNamesRecipe(s.region) : colonialPlaceNamesRecipe(sourcePart, s.tradition[s.setting === "new-lands" ? "2" : "2a"], s.context[s.setting === "new-lands" ? "2" : "2a"]),
        )
      : { slots: {}, notices: [] };
    const base = { ...(dialsOf(s) ? { dials: dialsOf(s) } : {}), ...(s.extras?.length ? { extras: s.extras } : {}), size: s.size, count: this.generationCount, seed: seedOverride, faithfulness: this.plugin.settings.faithfulness, strictness: this.plugin.settings.strictness, slots: own.slots, catalogue };
    if (s.setting === "native" && s.culture === PLACE_BRITAIN) {
      const land = this.land(SETTLEMENT_LAND_KEYS.britain);
      const biome = await this.readyBiome(this.catalogue().find(land.biome));
      options = { ...base, setting: "native", culture: "britain", region: s.region, biome: biome?.custom ? undefined : land.biome, customBiome: biome?.custom ? biome : undefined, terrain: land.terrain };
      tail = withRegion("British", s.region) + landHistorySuffix(land, this.customBiomes);
    } else if (s.setting === "native") {
      const era = s.eras[s.culture];
      const interstellar = findEra(findCulture(s.culture), era).id === INTERSTELLAR_ERA;
      const key = interstellar ? SETTLEMENT_LAND_KEYS.interstellar : cultureUsesBiomes(s.culture) ? SETTLEMENT_LAND_KEYS.world(s.culture) : undefined;
      const land = key ? this.land(key) : DEFAULT_LAND;
      // The world engine takes the biome itself, built-in or a pack.
      options = { ...base, setting: "native", culture: s.culture, era, customBiome: this.catalogue().find(land.biome), terrain: land.terrain };
      tail = worldHistoryLabel(WORLD_PLACE_NAMES_HISTORY_NAME, s.culture, era).slice(WORLD_PLACE_NAMES_HISTORY_NAME.length + 3) + landHistorySuffix(land, this.customBiomes);
    } else {
      const part: ColonialPart = s.setting === "new-lands" ? "2" : "2a";
      const land = this.land(`settlement:colonial:${part}`);
      const found = this.catalogue().find(land.biome);
      const custom = found?.custom ? await this.readyBiome(found) : undefined;
      const biome = custom ? undefined : land.biome;
      options = { ...base, setting: s.setting, tradition: s.tradition[part], context: s.context[part], biome, customBiome: custom, terrain: land.terrain, aliens: !!found?.space && s.aliens[part] };
      tail =
        colonialHistoryLabel(settingLabel(s.setting), part, s.tradition[part], s.context[part], custom ? undefined : biome) +
        landHistorySuffix(land, this.customBiomes, !!custom) +
        (found?.space && s.aliens[part] ? " · alien life" : "");
    }
    const generated = this.tryLand(() => generateSettlementNames(options));
    if (!generated) return;
    // Brief 5c §13.1: the people filler fills the name slots set to real-world or generated names.
    const result = sourcePart ? fillSettlementNames(generated, options, fillPlan(sourcePart, sources)) : generated;
    this.currentSeed = result.seed;
    this.renderRecipeResults(result.names, "module");
    await this.recordGenerationHistory(result.names.length, `${SETTLEMENT_NAMES_HISTORY_NAME} · ${sizeLabel(result.size)} · ${tail}${sourcePart ? ownNamesSuffix(sourcePart, sources) : ""}`);
    this.setStatus([...result.notices, ...own.notices].join(" "));
  }

  /** Urban brief §8: a settlement names preset, saved as the source module's recipe with the size. */
  private async openSaveSettlementPreset() {
    const s = this.settlementState;
    if (!this.settlementPresetable()) return;
    const custom = await this.loadCustomBiomes();
    const colonialPart: ColonialPart | undefined = s.setting === "native" ? undefined : s.setting === "new-lands" ? "2" : "2a";
    const land = this.land(colonialPart ? `settlement:colonial:${colonialPart}` : SETTLEMENT_LAND_KEYS.britain);
    const found = this.catalogue().find(land.biome);
    const biome = found ? (found.custom ? `[[${found.label}]]` : found.id) : undefined;
    const tradition = colonialPart ? s.tradition[colonialPart] : undefined;
    const context = colonialPart ? s.context[colonialPart] : undefined;
    const aliens = !!colonialPart && !!found?.space && s.aliens[colonialPart];
    // The one slots field holds the sources of the setting being saved (wizard retirement brief §4).
    const recipe = settlementPresetRecipe({ mixed: s.mixed, dials: s.dials, extras: s.extras, size: s.size, part: colonialPart, region: s.region, tradition, context, biome, terrain: land.terrain, aliens, sources: s.slots[s.setting] });
    const nameParts = colonialPart
      ? (() => {
          const t = COLONIAL_TRADITIONS.find((x) => x.id === (tradition ?? "general"))!;
          return [settingLabel(s.setting), traditionLabel(colonialPart, t.id, t.label), colonialContexts(colonialPart).find((c) => c.id === context)?.label.toLowerCase()];
        })()
      : ["British", regionPhrase(s.region), found ? biomeInline(found) : undefined];
    const name = [sizeLabel(s.size), ...nameParts].filter(Boolean).join(" · ");
    const description = settlementSentenceText({ size: s.size, setting: s.setting, region: s.region, tradition, context, biome, terrain: land.terrain, aliens }, custom);
    new PresetSaveModal(this.app, name, `${description}.`, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = `---\n${stringifyYaml(recipeToFrontmatter(recipe))}---\n\n${text}\n`;
      return this.writePreset(presetName, content, (existing) => isRecipeContent(existing) && !parseRecipeContent(existing).recipe.template);
    }).open();
  }

  /** Urban brief §8: loading a settlement names preset opens settlement names with its setting, size and choices. */
  private async openSettlementPreset(shape: Partial<RecipeSettings["shape"]>, recipeSlots: Record<string, SlotSetting> | undefined, from: string) {
    const s = this.settlementState;
    s.size = (SETTLEMENT_SIZES.find((x) => x.key === shape.settlement)?.key ?? "any");
    // Brief 8: the mix switch and dials the preset saved; an older preset has none and reads as one culture.
    s.extras = shape.extras && shape.extras.length > 0 ? shape.extras : undefined;
    s.mixed = shape.mix ? true : undefined;
    s.dials = shape.mix ? shape.dials : undefined;
    let biome: string | undefined = shape.biome && shape.biome !== "unknown" ? shape.biome : undefined;
    if (biome?.startsWith("[[")) {
      const name = biome.slice(2, -2);
      const target = this.app.metadataCache.getFirstLinkpathDest(name, from);
      const found = (await this.loadCustomBiomes()).find((b) => b.custom?.path === target?.path || b.label === name);
      biome = found?.custom?.path;
    }
    const land = { biome, terrain: shape.terrain || "any" };
    if (shape.part === "organic") {
      s.setting = "native";
      s.culture = PLACE_BRITAIN;
      s.region = PLACE_SHAPE_REGIONS.some((r) => r.code === shape.region) ? shape.region : undefined;
      this.landStates[SETTLEMENT_LAND_KEYS.britain] = land;
    } else {
      const part: ColonialPart = shape.part === "new-land" ? "2" : "2a";
      s.setting = part === "2" ? "new-lands" : "settled-lands";
      s.tradition[part] = shape.tradition && shape.tradition !== "general" ? shape.tradition : undefined;
      s.context[part] = shape.context || CONTEXT_PHRASES[part][0][0];
      s.aliens[part] = !!shape.aliens;
      this.landStates[`settlement:colonial:${part}`] = land;
    }
    // The recipe's one slots field belongs to the setting it was saved with; the other settings keep their own.
    const slotPart: SlotPart = shape.part === "organic" ? "organic" : slotPartOf(shape.part === "new-land" ? "2" : "2a");
    const { sources, unsupported } = sourcesOfRecipeSlots(recipeSlots, slotPart);
    s.slots = withPresetSources(s.slots, s.setting, sources);
    this.switchSection("settlementNames");
    if (unsupported.length > 0) this.setStatus(`The preset's source for ${unsupported.map((id) => `“${id}”`).join(", ")} can't be shown in the sentence; ${unsupported.length === 1 ? "it stays a placeholder" : "they stay placeholders"}.`);
  }

  /** Name ageing: "Age the name towards ‹target pack›". */
  private renderAgeingSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const pack = this.ageingPacks.find((p) => p.path === this.ageingTargetPath);
    sentence.appendText("Age the name towards ");
    this.sentenceLink(
      sentence,
      pack ? pack.label : "a target pack",
      "Target pack: the language the name ages towards",
      () => this.ageingPacks.filter((p) => !p.reason).map((p) => ({ id: p.path, label: p.label })),
      this.ageingTargetPath,
      (id) => (this.ageingTargetPath = id),
    );
  }

  /** Name takeover: "Take over names from ‹native pack› into ‹takeover pack›". */
  private renderTakeoverSentence(row: HTMLElement) {
    const view = this.takeoverView;
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    sentence.appendText("Take over names from ");
    this.sentenceLink(
      sentence,
      view.nativeLabel(),
      "Native pack: the names to be taken over",
      () => view.nativePacks.filter((p) => !p.reason).map((p) => ({ id: p.path, label: p.label })),
      view.nativePath,
      (id) => id && view.selectNative(id),
    );
    sentence.appendText(" into ");
    this.sentenceLink(
      sentence,
      view.takeoverLabel(),
      "Takeover pack: the language that adopts the names",
      () => view.takeoverPacks.filter((p) => !p.reason).map((p) => ({ id: p.path, label: p.label })),
      view.takeoverPath,
      (id) => id && view.selectTakeover(id),
    );
  }

  /** Tribal names (Tribal brief §18.3): headwords, with the two-line details as etymology. */
  private async runTribalNames() {
    const t = this.tribal;
    const land = this.land("tribal");
    await this.runTribal(this.tribalState(), (custom) => tribalHistoryLabel(TRIBAL_NAMES_HISTORY_NAME, t.tradition, land.biome, t.register, land.terrain, custom));
  }

  /** Presets brief §9: a tribal preset, run with the current quantity; history "tribal names · {name}". */
  private async runTribalPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { preset, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!preset) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runTribal(await this.presetState(preset, file.path), () => `${TRIBAL_NAMES_HISTORY_NAME} · ${preset.packName}`, problems);
  }

  /** Runs the tribal engine for a sentence state and shows the results as the module does. */
  private async runTribal(state: TribalSentenceState, label: (custom: Biome[]) => string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const catalogue = await this.readyCatalogue();
    const chosen = catalogue.find(state.biome);
    const guards = await this.loadSafeguards();
    const result = generateTribalNames({
      catalogue,
      tradition: state.tradition,
      ...(chosen?.custom ? { biomeData: chosen } : { biome: state.biome }),
      terrain: state.terrain,
      safeguards: guards.safeguards,
      register: state.register as TribalRegister,
      groupType: state.groupType,
      perspective: state.perspective,
      hostile: !!state.hostile,
      count: this.generationCount,
      seed: seedOverride,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => {
        const also = n.alternativeNames.length > 0 ? ` Also: ${n.alternativeNames.join(" · ")}` : "";
        const echo = n.echoesReal ? " Echoes a real historical name." : "";
        return { text: n.name, hasPlaceholder: false, etymology: `${tribalDetailsLine(n)}\n${n.origin}${also}${echo}` } as GeneratedName;
      }),
      "module",
    );
    await this.recordGenerationHistory(result.names.length, label(this.customBiomes));
    this.setStatus([...problems, ...result.notices, ...guards.notices].join(" "));
  }

  /** A preset's values as a sentence state; a biome pack link is looked up among the user's packs. */
  private async presetState(preset: TribalPreset, from: string): Promise<TribalSentenceState> {
    let biome: string | undefined = preset.biome === "homeland" ? undefined : preset.biome;
    if (biome?.startsWith("[[")) {
      const name = biome.slice(2, -2);
      const target = this.app.metadataCache.getFirstLinkpathDest(name, from);
      const found = (await this.loadCustomBiomes()).find((b) => b.custom?.path === target?.path || b.label === name);
      biome = found?.custom?.path;
    }
    return {
      tradition: preset.tradition,
      groupType: preset.groupType === "any" ? undefined : preset.groupType,
      biome,
      terrain: preset.terrain,
      register: preset.register,
      perspective: preset.perspective === "any" ? undefined : preset.perspective,
      hostile: preset.hostile,
    };
  }

  /** Presets brief §9: "Open in tribes and kin groups" applies the preset's choices for this session. */
  private async openPresetInModule() {
    if (this.currentPackType === "recipePack" && this.settlementPreset) {
      await this.openSettlementPreset(this.settlementPreset, this.settlementPresetSlots, this.currentRecipePath ?? "");
      return;
    }
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) return;
    const { preset, group, byname, vessel, waters, wilds, realm, route, street, inn, building, monument, kit, event, money, time, thing, peoples, deity, nativePlace, exploration, expansion } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (nativePlace || exploration || expansion) {
      // Wizard retirement brief §4: the preset's choices, applied to its module for this session.
      await this.openPlacePresetInModule(file.path, nativePlace, exploration, expansion);
      return;
    }
    if (peoples) {
      // Peoples and tongues brief §13: the preset's choices, applied to the module for this session.
      this.peopleState = this.peoplePresetState(peoples);
      this.skipPeopleFill = true;
      try {
        this.switchSection("peoplesTongues");
      } finally {
        this.skipPeopleFill = false;
      }
      return;
    }
    if (thing) {
      // Named things brief §14: the preset's choices, applied to the module for this session.
      this.thingStates[thing.thingModule] = this.thingPresetState(thing);
      this.switchSection(THINGS_DATA.modules.find((m) => m.key === thing.thingModule)!.section as NameForgeSection);
      return;
    }
    if (time) {
      // Time and sky brief §14: the preset's choices, applied to the module for this session.
      if (time.timeModule === "sky") this.skyState = this.timePresetState(time);
      else this.calendarState = this.timePresetState(time);
      this.switchSection(time.timeModule === "sky" ? "skyNames" : "calendarNames");
      return;
    }
    if (money) {
      // Money brief §14: the preset's choices, applied to the module for this session.
      this.moneyState = this.moneyPresetState(money);
      this.switchSection("moneyNames");
      return;
    }
    if (deity) {
      // Deities brief §12: the preset's choices, applied to the module for this session.
      // Line-up brief §2.5: a place preset opens sacred places; any other kind opens deities.
      if (deityPresetModule(deity.deityKind) === "sacredPlaces") {
        this.sacredPlaceState = this.sacredPlacePresetState(deity);
        this.switchSection("sacredPlaces");
      } else {
        this.deityState = this.deityPresetState(deity);
        this.switchSection("deityNames");
      }
      return;
    }
    if (event) {
      // Events brief §12: the preset's choices, applied to the module for this session.
      this.eventState = this.eventPresetState(event);
      this.switchSection("eventNames");
      return;
    }
    if (kit) {
      // Settlement kit §11: the preset's choices, applied to the module for this session.
      this.kitState = this.kitPresetState(kit);
      this.switchSection("settlementKit");
      return;
    }
    if (building) {
      // Buildings brief §13: the preset's choices, applied to the module for this session.
      this.buildingState = this.buildingPresetState(building);
      this.switchSection("buildingNames");
      return;
    }
    if (monument) {
      // Monuments brief §14.5: the preset's choices, applied to the module for this session.
      this.monumentState = this.monumentPresetState(monument);
      this.switchSection("monumentNames");
      return;
    }
    if (inn) {
      // Inns brief §13: the preset's choices, applied to the module for this session.
      this.innState = this.innPresetState(inn);
      this.switchSection("innNames");
      return;
    }
    if (street) {
      // Streets brief §14: the preset's choices, applied to the module for this session.
      this.streetState = this.streetPresetState(street);
      this.switchSection("streetNames");
      return;
    }
    if (route) {
      // Route names brief §13: the preset's choices, applied to the module for this session.
      this.routeState = this.routePresetState(route);
      this.switchSection("routeNames");
      return;
    }
    if (realm) {
      // Realms brief §13: the preset's choices, applied to the module for this session.
      this.realmState = this.realmPresetState(realm);
      this.switchSection("realms");
      return;
    }
    if (wilds) {
      // Wild lands brief §14: the preset's choices, applied to its module for this session.
      this.wildsStates[wilds.wildsModule] = this.wildsPresetState(wilds);
      this.switchSection(wilds.wildsModule);
      return;
    }
    if (waters) {
      // Seas and coasts brief §15: the preset's choices, applied to its module for this session.
      this.watersStates[waters.watersModule] = this.watersPresetState(waters);
      this.switchSection(waters.watersModule);
      return;
    }
    if (vessel) {
      // Ships brief §15: the preset's choices, applied to its module for this session.
      this.vesselStates[vessel.vesselModule] = this.vesselPresetState(vessel);
      this.switchSection(vessel.vesselModule);
      return;
    }
    if (byname) {
      // Bynames brief §12: the preset's choices, applied to its module for this session.
      this.bynameStates[byname.bynameModule] = bynamePresetState(byname);
      this.switchSection(byname.bynameModule);
      return;
    }
    if (group) {
      // Group brief §13: the preset's choices, applied to its module for this session.
      const family = findFamily(group.family)!;
      this.groupStates[family.key] = groupPresetState(group);
      this.switchSection(family.section as NameForgeSection);
      return;
    }
    if (!preset) return;
    this.setTribalState(await this.presetState(preset, file.path));
    this.switchSection("tribalNames");
  }

  // ── Realms and polities (Realms brief) ────────────────────────────────────

  private realmPresetState(p: RealmPreset): RealmSentenceState {
    return {
      culture: p.culture,
      character: p.character === "any" ? undefined : p.character,
      era: p.era,
      genre: p.genre,
      fantastic: p.fantastic,
      namedFor: p.namedFor,
      biome: p.biome === "homeland" ? undefined : p.biome,
      terrain: p.terrain,
      tone: p.tone,
      length: p.length,
      output: p.output,
      people: p.people,
      ...(p.peoples ? { peoples: true } : {}),
    };
  }

  private realmLimits(custom: Biome[]) {
    void custom;
    const catalogue = this.catalogue();
    return { biomes: catalogue.all, findBiome: (id: string | undefined) => catalogue.find(id), spaceBiomes: catalogue.space };
  }

  /** §2: the sentence; the biome menu reads the biome packs afresh when it opens. */
  private renderRealmSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const segments = (custom: Biome[]) => realmSentence(this.realmState, this.realmLimits(custom));
    for (const segment of segments(this.customBiomes)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(
        sentence,
        segment.text,
        segment.title,
        async () => {
          const found = segments(await this.loadCustomBiomes()).find((s) => typeof s !== "string" && s.field === segment.field);
          return typeof found === "object" ? found.choices : segment.choices;
        },
        segment.current,
        (id) => {
          this.realmState = chooseRealm(this.realmState, segment.field, id, (x) => this.catalogue().find(x));
        },
      );
    }
  }

  /** GN §14: the finished strings only; history "realms and polities · {setting} · {culture} · {era}…". */
  private async runRealms(state = this.realmState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadRealmSafeguards();
    const custom = await this.loadCustomBiomes();
    const catalogue = await this.readyCatalogue();
    const biome = state.biome ? catalogue.find(state.biome) : undefined;
    const result = generateRealmNames({
      catalogue,
      culture: state.culture,
      character: state.character,
      era: state.era,
      genre: state.genre,
      fantastic: state.fantastic,
      namedFor: state.namedFor,
      ...(biome?.custom ? { biomeData: biome } : { biome: biome?.id }),
      terrain: state.terrain,
      tone: state.tone,
      length: state.length,
      output: state.output,
      people: state.people,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
    });
    this.currentSeed = result.seed;
    // Peoples and tongues brief §10: each realm's people and adjective, drawn on the second stream.
    const texts = state.peoples
      ? realmRowsWithPeoples(result.names, result.seed, {
          culture: state.culture,
          era: REALM_DATA.eras.find((e) => e.key === state.era)?.code,
          tone: state.tone,
          safeguards: (await this.loadSettlementSafeguards(PEOPLES_DATA.safeguards)).safeguards,
        })
      : result.names.map((n) => n.text);
    this.renderRecipeResults(
      result.names.map((n, i) => ({ text: texts[i], hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    const character = REALM_CHARACTERS.find((c) => c.key === state.character)?.key;
    const history = (label ?? realmHistoryLabel(state.genre, state.fantastic, state.culture, state.era, character, state.tone)) + (state.peoples ? " · with peoples" : "");
    await this.recordGenerationHistory(result.names.length, history);
    this.setStatus([...problems, ...result.notices, ...guards.notices].join(" "));
  }

  /** §12.4: every realm safeguard pack in the names folder, merged with the built-in lists. */
  private async loadRealmSafeguards(): Promise<{ safeguards?: GroupSafeguards; notices: string[] }> {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    const packs = [];
    for (const child of folder?.children ?? []) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      const content = await this.app.vault.cachedRead(child);
      if (isRealmSafeguardPackContent(content)) packs.push(parseSafeguardPack(content));
    }
    if (packs.length === 0) return { notices: [] };
    const g = REALM_DATA.safeguards;
    const { notices, block, flag, flagBlocks } = mergeSafeguards({ blockList: g.block, flagList: g.flag, flagListBlocks: g.flagListBlocks }, packs);
    return { safeguards: { block, flag, flagListBlocks: flagBlocks }, notices };
  }

  /** §13: "{culture} · {character or module} · {era}", described by the sentence. */
  private openSaveRealmPreset() {
    const state = this.realmState;
    const culture = REALM_CULTURES.find((c) => c.key === state.culture)?.label ?? "General";
    const character = REALM_CHARACTERS.find((c) => c.key === state.character);
    const name = [culture, character ? character.menu : SECTION_LABELS.realms].join(" · ");
    const description = realmSentenceText(realmSentence(state, this.realmLimits(this.customBiomes)));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        character: state.character ?? "any",
        era: state.era,
        genre: state.genre,
        fantastic: state.fantastic,
        namedFor: state.namedFor,
        biome: state.biome ?? "homeland",
        terrain: state.terrain,
        tone: state.tone,
        length: state.length,
        output: state.output,
        people: state.people,
        peoples: !!state.peoples,
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).realm);
    }).open();
  }

  /** §13: a realm preset, run as the module runs; history "realms and polities · {preset}". */
  private async runRealmPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { realm, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!realm) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runRealms(this.realmPresetState(realm), `${SECTION_LABELS.realms} · ${realm.packName}`, problems);
  }

  // ── Peoples and tongues (Peoples and tongues brief) ───────────────────────

  private peoplePresetState(p: PeoplePreset): PeopleSentenceState {
    return normalisePeoples({
      culture: p.culture,
      source: p.peopleSource,
      pack: p.pack,
      section: p.section || undefined,
      era: p.era,
      giving: p.giving,
      tone: p.tone,
      detail: p.detail,
      names: p.names.join("\n"),
    });
  }

  /** §2: the sentence, with the typed box under it for names I type. */
  private renderPeopleSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const state = this.peopleState;
    if (state.source === "pack" && !this.bynamePacksLoaded) {
      this.bynamePacksLoaded = true;
      void this.loadBynamePacks().then(() => this.renderContextRow());
    }
    for (const segment of peopleSentence(state, this.bynamePacks)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      const choices = segment.field === "pack" ? async () => (await this.loadBynamePacks()).map((p) => ({ id: p.name, label: p.name })) : () => segment.choices;
      this.sentenceLink(sentence, segment.text, segment.title, choices, segment.current, (id) => {
        this.peopleState = choosePeoples(this.peopleState, segment.field, id, this.bynamePacks);
        if (segment.field === "source" && id === "pack") void this.loadBynamePacks().then(() => this.renderContextRow());
      });
    }
    this.peopleBoxEl = null;
    if (state.source === "typed") {
      const box = row.createEl("textarea", {
        cls: "nameforge-modal__people-names",
        attr: { rows: "3", placeholder: "One name per line, or separated by commas.", "aria-label": "Names to work from", spellcheck: "false" },
      });
      box.value = state.names;
      box.addEventListener("input", () => (this.peopleState = { ...this.peopleState, names: box.value }));
      this.peopleBoxEl = box;
    }
  }

  /** §2.3: the pack's draw through the word-list `//` path, by the `##` section; undefined when the pack can't be drawn. */
  private async peopleDraw(state: PeopleSentenceState): Promise<{ draw?: (rng: () => number) => string | null; notices: string[] }> {
    const packs = await this.loadBynamePacks();
    const name = state.pack && packs.some((p) => p.name === state.pack) ? state.pack : undefined;
    if (!name) return { notices: [state.pack ? `Pack “${state.pack}” wasn't found; using the typed names.` : "No name packs found; using the typed names."] };
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    const folder = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    const { draw, notices } = await host.packDraw(name, normalizePath(`${folder}/${name}.md`));
    if (!draw) return { notices };
    const headings = packs.find((p) => p.name === name)?.headings ?? [];
    return { draw: (rng) => draw(peopleSectionRequest(state, headings), "whole", rng), notices };
  }

  /** §2.3: the names a source gives (the typed names, a pack's, new realms' or new place names). */
  private async peopleSourceNames(state: PeopleSentenceState, seed: number, notices: string[]): Promise<string[] | undefined> {
    const count = this.generationCount;
    let source = state.source;
    if (source === "pack") {
      const pack = await this.peopleDraw(state);
      notices.push(...pack.notices);
      if (!pack.draw) source = "typed";
      else {
        const rng = mulberry32(seed);
        const seen = new Set<string>();
        const names: string[] = [];
        for (let i = 0; i < count * 20 && names.length < count; i++) {
          const name = pack.draw(rng)?.trim();
          if (!name || seen.has(name.toLowerCase())) continue;
          seen.add(name.toLowerCase());
          names.push(name);
        }
        return names;
      }
    }
    if (source === "typed") return parseTypedNames(state.names);
    if (source === "realms") {
      // RP's eras: the steam age is modern; the genre follows the era.
      const era = ({ AN: "ancient", MD: "medieval", EM: "earlyModern", ST: "modern", MO: "modern", NF: "nearFuture", IS: "interstellar" } as const)[state.era];
      const batch = generateRealmNames({
        culture: state.culture,
        era,
        genre: state.era === "NF" || state.era === "IS" ? "scifi" : state.era === "ST" || state.era === "MO" ? "modern" : "fantasy",
        namedFor: "anything",
        tone: state.tone,
        output: "short",
        people: "invented",
        count,
        seed,
      });
      notices.push(...batch.notices);
      return batch.names.map((n) => n.short);
    }
    // New place names: the world module where it has the culture, british place names for norman-british and general.
    const want = count * 3;
    const faith = { faithfulness: this.plugin.settings.faithfulness, strictness: this.plugin.settings.strictness };
    const texts: string[] = WORLD_CULTURES.some((c) => c.id === state.culture)
      ? generateWorldPlaceNames({ culture: state.culture, count: want, seed, ...faith }).names.map((n) => n.text)
      : (this.tryLand(() => generatePlaceNames({ recipe: britishPlaceNamesRecipe(undefined), slots: {}, count: want, seed, ...faith }))?.names ?? []).map((n) => n.text);
    // A placeholder name is skipped and redrawn, up to three times the batch size.
    return texts.filter((t) => !t.includes("[")).slice(0, count);
  }

  /** §2.3, §9: one row per name; history "peoples and tongues · {era} · {culture} · {source}…". */
  private async runPeoples(state = this.peopleState, label?: string, problems: string[] = []) {
    if (this.peopleBoxEl) state = { ...state, names: this.peopleBoxEl.value };
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const seed = seedOverride ?? (Math.random() * 0xffffffff) >>> 0;
    const notices: string[] = [];
    const names = await this.peopleSourceNames(state, seed, notices);
    if (!names || names.length === 0) {
      this.setStatus([...problems, ...notices, state.source === "typed" || state.source === "pack" ? "Type one or more names." : "No names could be generated."].join(" "));
      return;
    }
    const guards = await this.loadSettlementSafeguards(PEOPLES_DATA.safeguards);
    const result = generatePeopleRows({ names, culture: state.culture, era: state.era, tone: state.tone, giving: state.giving, detail: state.detail, seed, safeguards: guards.safeguards });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.rows.map((r) => ({ text: r.text, hasPlaceholder: r.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.rows.length, label ?? peopleHistory(state));
    this.setStatus([...problems, ...notices, ...result.notices, ...guards.notices].join(" "));
  }

  /** §13: "{culture} · Peoples", described by the sentence. */
  private openSavePeoplePreset() {
    const state = this.peopleBoxEl ? { ...this.peopleState, names: this.peopleBoxEl.value } : this.peopleState;
    const name = `${PEOPLE_CULTURES.find((c) => c.key === state.culture)?.label ?? "General"} · Peoples`;
    const description = peopleSentenceText(peopleSentence(state, this.bynamePacks));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        peopleSource: state.source,
        pack: state.source === "pack" ? state.pack : undefined,
        section: state.source === "pack" ? state.section ?? "" : "",
        names: parseTypedNames(state.names),
        era: state.era,
        giving: state.giving,
        tone: state.tone,
        detail: state.detail,
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).peoples);
    }).open();
  }

  /** §13: a peoples preset, run as the module runs; history "peoples and tongues · {preset}". */
  private async runPeoplePreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { peoples, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!peoples) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.loadBynamePacks();
    const previous = this.peopleBoxEl;
    this.peopleBoxEl = null;
    try {
      await this.runPeoples(this.peoplePresetState(peoples), `${SECTION_LABELS.peoplesTongues} · ${peoples.packName}`, problems);
    } finally {
      this.peopleBoxEl = previous;
    }
  }

  // ── Route names (Route names brief) ──────────────────────────────────────

  private routePresetState(p: RoutePreset): RouteSentenceState {
    return chooseRoute(
      {
        culture: p.culture,
        kind: p.routeKind === "any" ? undefined : p.routeKind,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
        scale: p.scale ?? "any",
        ftl: p.ftl ?? "any",
      },
      "culture",
      p.culture,
    );
  }

  /** §2: the sentence. */
  private renderRouteSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of routeSentence(this.routeState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.routeState = chooseRoute(this.routeState, segment.field, id);
      }, !!segment.muted);
    }
  }

  /** GN §14: the finished strings only; history "route names · {era} · {culture}…". */
  private async runRoutes(state = this.routeState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadSettlementSafeguards();
    const vocab = await this.loadSettlementVocabulary(guards.safeguards);
    const result = generateRouteNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      scale: state.scale,
      ftl: state.ftl,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? routeHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** The names folder's markdown notes. */
  private namesFolderNotes(): TFile[] {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    return (folder?.children ?? []).filter((c): c is TFile => c instanceof TFile && c.extension === "md");
  }

  /** §12.6: every settlement safeguard pack in the names folder, merged with the built-in lists. */
  private async loadSettlementSafeguards(g: { block: string[]; flag: string[]; flagListBlocks: boolean } = ROUTE_DATA.safeguards): Promise<{ safeguards?: GroupSafeguards; notices: string[] }> {
    const packs = [];
    for (const file of this.namesFolderNotes()) {
      const content = await this.app.vault.cachedRead(file);
      if (isSettlementSafeguardPackContent(content)) packs.push(parseSafeguardPack(content));
    }
    if (packs.length === 0) return { notices: [] };
    const { notices, block, flag, flagBlocks } = mergeSafeguards({ blockList: g.block, flagList: g.flag, flagListBlocks: g.flagListBlocks }, packs);
    return { safeguards: { block, flag, flagListBlocks: flagBlocks }, notices };
  }

  /** §3.3: the shared pools with every vocabulary pack in the names folder; blocked words dropped. */
  private async loadSettlementVocabulary(safeguards = defaultRouteSafeguards(), blocked: (word: string, guards?: GroupSafeguards, pool?: string) => boolean = routeWordBlocked) {
    const notes = this.namesFolderNotes().map((file) => ({ basename: file.basename, read: () => this.app.vault.cachedRead(file) }));
    return loadVocabulary(notes, (word, pool) => blocked(word, safeguards, pool));
  }

  // ── Inns and taverns (Inns brief) ────────────────────────────────────────

  private innPresetState(p: InnPreset): InnSentenceState {
    const base: InnSentenceState = {
      culture: p.culture,
      kind: p.innKind === "any" ? undefined : p.innKind,
      era: p.era,
      fantastic: p.fantastic,
      region: p.region === "all" ? undefined : p.region,
      setting: p.innSetting,
      form: p.form,
      tone: p.tone,
      people: p.people,
      series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
    };
    return chooseInn(base, "kind", base.kind);
  }

  /** §2: the sentence. */
  private renderInnSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of innSentence(this.innState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.innState = chooseInn(this.innState, segment.field, id);
      }, !!segment.muted);
    }
  }

  /** GN §14: the finished strings only; history "inns and taverns · {era} · {culture}…". */
  private async runInns(state = this.innState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const monumentGuards = await this.loadMonumentGuards();
    const guards = await this.loadSettlementSafeguards(INN_DATA.safeguards);
    const routeGuards = await this.loadSettlementSafeguards();
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, innWordBlocked);
    const result = generateInnNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      setting: state.setting,
      form: innFormFor(state),
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      routeSafeguards: routeGuards.safeguards,
      landmarkSafeguards: (await this.loadSettlementSafeguards(BUILDING_DATA.safeguards)).safeguards,
      monumentSafeguards: monumentGuards.safeguards,
      honourees: monumentGuards.honourees,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? innHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §13: "{culture} · {kind or inns and taverns}", described by the sentence. */
  private openSaveInnPreset() {
    const state = this.innState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const kind = INN_KINDS.find((k) => k.key === state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS.innNames].join(" · ");
    const description = innSentenceText(innSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        region: state.region ?? "all",
        innKind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        innSetting: state.setting,
        form: state.form,
        tone: state.tone,
        people: state.people,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).inn);
    }).open();
  }

  /** §13: an inn preset, run as the module runs; history "inns and taverns · {preset}". */
  private async runInnPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { inn, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!inn) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runInns(this.innPresetState(inn), `${SECTION_LABELS.innNames} · ${inn.packName}`, problems);
  }

  // ── Deities and sacred places (Deities brief; two modules since the line-up brief) ──

  private deityPresetState(p: DeityPreset): DeitySentenceState {
    const base: DeitySentenceState = {
      culture: p.culture,
      kind: p.deityKind === "any" ? undefined : p.deityKind,
      domain: p.domain === "any" ? undefined : p.domain,
      gender: p.gender,
      era: p.era,
      fantastic: p.fantastic,
      tone: p.tone,
      names: p.names,
      ...(p.pack ? { pack: p.pack } : {}),
      series: p.series,
    };
    return chooseDeity(base, "domain", base.domain);
  }

  /** Line-up brief §2.5: a place preset's choices for the sacred places module. */
  private sacredPlacePresetState(p: DeityPreset): SacredPlaceSentenceState {
    const base: SacredPlaceSentenceState = { culture: p.culture, domain: p.domain === "any" ? undefined : p.domain, era: p.era, fantastic: p.fantastic, tone: p.tone, ...(p.mixed ? { mixed: true } : {}), ...(p.mixed && p.dials ? { dials: p.dials } : {}), ...(p.extras?.length ? { extras: p.extras } : {}) };
    return chooseSacredPlace(base, "domain", base.domain);
  }

  /** Line-up brief §2.3: the sacred places sentence (no kind, gender, names, pack or series links). */
  private renderSacredPlaceSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of sacredPlaceSentence(this.sacredPlaceState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.sacredPlaceState = chooseSacredPlace(this.sacredPlaceState, segment.field as SacredPlaceField, id);
      }, !!segment.muted);
    }
  }

  /** Line-up brief §2.3: always places, any gender, titles only, each one separate. */
  private async runSacredPlaces(state = this.sacredPlaceState, label?: string, problems: string[] = []) {
    await this.runDeities(sacredPlaceAsDeityState(state), label ?? sacredPlaceHistoryLabel(state), problems);
  }

  /** §2: the sentence (the pack link lists the name packs, as bynames do). */
  private renderDeitySentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    if (this.deityState.names === "pack" && !this.bynamePacksLoaded) {
      this.bynamePacksLoaded = true;
      void this.loadBynamePacks().then(() => this.renderContextRow());
    }
    for (const segment of deitySentence(this.deityState, this.bynamePacks.map((p) => p.name))) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      const choices = segment.field === "pack" ? async () => (await this.loadBynamePacks()).map((p) => ({ id: p.name, label: p.name })) : () => segment.choices;
      this.sentenceLink(sentence, segment.text, segment.title, choices, segment.current, (id) => {
        const next = chooseDeity(this.deityState, segment.field, id);
        if (segment.field === "names" && next.names === "pack" && !next.pack) next.pack = this.bynamePacks[0]?.name;
        this.deityState = next;
        if (segment.field === "names" && next.names === "pack") void this.loadBynamePacks().then(() => this.renderContextRow());
      });
    }
  }

  /** §7.1: names from a pack through BT's draw, the section by gender (the first section for neither). */
  private async deityDraw(state: DeitySentenceState): Promise<{ draw?: (g: "m" | "f" | "n", rng: () => number) => string | null; notices: string[] }> {
    if (state.names !== "pack") return { notices: [] };
    const packs = await this.loadBynamePacks();
    const name = state.pack ?? packs[0]?.name;
    if (!name) return { notices: ["No name packs found; placeholders used."] };
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    const folder = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    const { draw, notices } = await host.packDraw(name, normalizePath(`${folder}/${name}.md`));
    if (!draw) return { notices };
    const headings = packs.find((p) => p.name === name)?.headings ?? [];
    return {
      draw: (g, rng) => draw(g === "n" ? (headings[0] ? { section: headings[0] } : {}) : bynameSectionRequest({ section: "gender" }, headings, "self", g === "m" ? "male" : "female"), "whole", rng),
      notices,
    };
  }

  /** GN §14: the finished strings only; history "deities · {era} · {culture}…" (sacred places pass their own). */
  private async runDeities(state = this.deityState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const s = effectiveDeityState(state);
    // §11.5: settlement safeguard packs apply here too.
    const guards = await this.loadSettlementSafeguards(DEITY_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, deityWordBlocked);
    const pack = await this.deityDraw(s);
    const result = generateDeityNames({
      catalogue: await this.readyCatalogue(),
      culture: s.culture,
      kind: s.kind,
      // Line-up brief §2.2: kind Any in the deities module means deities and pantheons.
      ...(s.kind ? {} : { kinds: DEITIES_MODULE_KINDS }),
      domain: s.domain,
      gender: s.gender,
      era: s.era,
      fantastic: s.fantastic,
      tone: s.tone,
      // A pack that can't be drawn runs with placeholders (BT §12).
      names: s.names === "pack" && !pack.draw ? "placeholder" : s.names,
      drawName: pack.draw,
      series: s.series,
      ...(dialsOf(s) ? { dials: dialsOf(s) } : {}),
      ...(s.extras?.length ? { extras: s.extras } : {}),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? deityHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...pack.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §12: "{culture} · {kind or Deities}" or "{culture} · Sacred places", described by the sentence. */
  private openSaveDeityPreset(places = false) {
    // Line-up brief §2.5: sacred places save kind place, any gender, titles, no series; deities never save place.
    const state = places ? sacredPlaceAsDeityState(this.sacredPlaceState) : this.deityState;
    const culture = DEITY_CULTURES.find((c) => c.key === state.culture)?.label ?? "General";
    const kind = DEITY_KINDS.find((k) => k.key === state.kind);
    const name = [culture, places ? "Sacred places" : kind ? kind.menu : "Deities"].join(" · ");
    const description = deitySentenceText(places ? sacredPlaceSentence(this.sacredPlaceState) : deitySentence(state, this.bynamePacks.map((p) => p.name)));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        deityKind: state.kind ?? "any",
        domain: state.domain ?? "any",
        gender: state.gender,
        era: state.era,
        fantastic: state.fantastic,
        tone: state.tone,
        names: state.names,
        ...(state.names === "pack" && state.pack ? { pack: state.pack } : {}),
        series: state.series,
        ...(places && state.mixed ? { mixed: true } : {}),
        ...(places && state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).deity);
    }).open();
  }

  /** §12: a deity preset, run as its module runs; history "deities · {preset}" or "sacred places · {preset}". */
  private async runDeityPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { deity, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!deity) {
      this.setStatus(problems.join(" "));
      return;
    }
    if (deityPresetModule(deity.deityKind) === "sacredPlaces") await this.runSacredPlaces(this.sacredPlacePresetState(deity), `${SECTION_LABELS.sacredPlaces} · ${deity.packName}`, problems);
    else await this.runDeities(this.deityPresetState(deity), `${SECTION_LABELS.deityNames} · ${deity.packName}`, problems);
  }

  // ── Events and eras (Events brief) ───────────────────────────────────────

  private eventPresetState(p: EventPreset): EventSentenceState {
    const base: EventSentenceState = {
      culture: p.culture,
      kind: p.eventKind === "any" ? undefined : p.eventKind,
      era: p.era,
      fantastic: p.fantastic,
      scale: p.scale,
      tone: p.tone,
      people: p.people,
      series: p.series,
    };
    return chooseEvent(base, "kind", base.kind);
  }

  /** §2: the sentence. */
  private renderEventSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of eventSentence(this.eventState)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.eventState = chooseEvent(this.eventState, segment.field, id);
      });
    }
  }

  /** GN §14: the finished strings only; history "events and eras · {era} · {culture}…". */
  private async runEvents(state = this.eventState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    // §11.5: settlement safeguard packs apply here too.
    const guards = await this.loadSettlementSafeguards(EVENT_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, eventWordBlocked);
    const result = generateEventNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      scale: state.scale,
      tone: state.tone,
      people: state.people,
      series: state.series,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? eventHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §12: "{culture} · {kind or events and eras}", described by the sentence. */
  private openSaveEventPreset() {
    const state = this.eventState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const kind = EVENT_KINDS.find((k) => k.key === state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS.eventNames].join(" · ");
    const description = eventSentenceText(eventSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        eventKind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        scale: state.scale,
        tone: state.tone,
        people: state.people,
        series: state.series,
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).event);
    }).open();
  }

  /** §12: an event preset, run as the module runs; history "events and eras · {preset}". */
  private async runEventPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { event, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!event) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runEvents(this.eventPresetState(event), `${SECTION_LABELS.eventNames} · ${event.packName}`, problems);
  }

  // ── Money and coins (Money brief) ────────────────────────────────────────

  private moneyPresetState(p: MoneyPreset): MoneySentenceState {
    return normaliseMoney({
      culture: p.culture,
      kind: p.moneyKind === "any" ? undefined : p.moneyKind,
      era: p.era,
      fantastic: p.fantastic,
      value: p.value,
      words: p.words,
      tone: p.tone,
      people: p.people,
      series: p.series,
    });
  }

  /** §2: the sentence. */
  private renderMoneySentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of moneySentence(this.moneyState)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.moneyState = chooseMoney(this.moneyState, segment.field, id);
      });
    }
  }

  /** GN §14: the finished strings only; history "money and coins · {era} · {culture}…". A valued coinage's source line is a notice, not a name. */
  private async runMoney(state = this.moneyState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    // §13.5: settlement safeguard packs apply here too.
    const guards = await this.loadSettlementSafeguards(MONEY_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, moneyWordBlocked);
    const result = generateMoneyNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      value: state.value,
      words: state.words,
      tone: state.tone,
      people: state.people,
      series: state.series,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? moneyHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §14: "{culture} · {kind or Money}", described by the sentence. */
  private openSaveMoneyPreset() {
    const state = this.moneyState;
    const culture = findMoneyCulture(state.culture)?.label ?? "General";
    const kind = findMoneyKind(state.kind);
    const name = [culture, kind ? kind.menu : "Money"].join(" · ");
    const description = moneySentenceText(moneySentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        moneyKind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        value: state.value,
        words: state.words,
        tone: state.tone,
        people: state.people,
        series: state.series,
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).money);
    }).open();
  }

  /** §14: a money preset, run as the module runs; history "money and coins · {preset}". */
  private async runMoneyPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { money, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!money) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runMoney(this.moneyPresetState(money), `${SECTION_LABELS.moneyNames} · ${money.packName}`, problems);
  }

  // ── Calendars and festivals, and sky lore (Time and sky brief) ───────────

  private timeStateOf(module: "calendar" | "sky") {
    return module === "sky" ? this.skyState : this.calendarState;
  }
  private setTimeState(module: "calendar" | "sky", state: TimeSentenceState) {
    if (module === "sky") this.skyState = state;
    else this.calendarState = state;
  }

  private timeLimits(custom: Biome[]): TimeSentenceLimits {
    return this.realmLimits(custom);
  }

  private timePresetState(p: TimePreset): TimeSentenceState {
    const limits = this.timeLimits(this.customBiomes);
    return normaliseTime(p.timeModule, {
      culture: p.culture,
      kind: p.kind,
      era: p.era,
      fantastic: p.fantastic,
      biome: p.biome === "homeland" ? undefined : p.biome,
      start: p.start,
      words: p.words,
      tone: p.tone,
      people: p.people,
      series: p.series,
    }, limits);
  }

  /** §2: the sentence; the biome menu reads the biome packs afresh when it opens. */
  private renderTimeSentence(row: HTMLElement, section: "calendarNames" | "skyNames") {
    const module = section === "skyNames" ? "sky" : "calendar";
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const segments = (custom: Biome[]) => timeSentence(module, this.timeStateOf(module), this.timeLimits(custom));
    for (const segment of segments(this.customBiomes)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(
        sentence,
        segment.text,
        segment.title,
        async () => {
          const found = segments(await this.loadCustomBiomes()).find((s) => typeof s !== "string" && s.field === segment.field);
          return typeof found === "object" ? found.choices : segment.choices;
        },
        segment.current,
        (id) => {
          const before = this.timeStateOf(module);
          const after = chooseTime(module, before, segment.field, id, this.timeLimits(this.customBiomes));
          this.setTimeState(module, after);
          const notice = timeBiomeResetNotice(before, after);
          if (notice) this.setStatus(notice);
        },
      );
    }
  }

  /** GN §14: the finished names; the season and leap tags are display only, and the system line a notice. History "calendars and festivals · …" / "sky lore · …". */
  private async runTime(module: "calendar" | "sky", state = this.timeStateOf(module), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadSettlementSafeguards(TIME_SKY.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, timeWordBlocked);
    const custom = await this.loadCustomBiomes();
    const limits = this.timeLimits(custom);
    const catalogue = await this.readyCatalogue();
    const biome = state.biome ? catalogue.find(state.biome) : undefined;
    const result = generateTimeSkyNames({
      catalogue,
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      biome,
      start: state.start,
      words: state.words,
      tone: state.tone,
      people: state.people,
      series: state.series,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderResults(
      result.names.map((n) => n.text),
      undefined,
      result.names.map((n) => n.tag),
    );
    await this.recordGenerationHistory(result.names.length, label ?? timeHistoryLabel(module, state, limits));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §14: "{culture} · {kind menu}", described by the sentence. */
  private openSaveTimePreset(module: "calendar" | "sky") {
    const state = this.timeStateOf(module);
    const limits = this.timeLimits(this.customBiomes);
    const culture = findTimeCulture(state.culture)?.label ?? "General";
    const name = [culture, findTimeKind(state.kind)?.menu ?? state.kind].join(" · ");
    const description = timeSentenceText(timeSentence(module, state, limits));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        timeModule: module,
        culture: state.culture,
        kind: state.kind,
        era: state.era,
        fantastic: state.fantastic,
        biome: state.biome ?? "homeland",
        start: state.start,
        words: state.words,
        tone: state.tone,
        people: state.people,
        series: state.series,
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).time);
    }).open();
  }

  /** §14: a time or sky preset, run as the module runs; history "calendars and festivals · {preset}". */
  private async runTimePreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { time, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!time) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.loadCustomBiomes();
    await this.runTime(time.timeModule, this.timePresetState(time), `${SECTION_LABELS[time.timeModule === "sky" ? "skyNames" : "calendarNames"]} · ${time.packName}`, problems);
  }

  // ── Named things (Named things brief) ────────────────────────────────────

  private thingState(module: ThingModule): ThingSentenceState {
    return (this.thingStates[module] ??= { ...DEFAULT_THING_STATE });
  }

  private thingPresetState(p: ThingPreset): ThingSentenceState {
    const pack = p.owner !== "anyone" && p.owner !== "none";
    return normaliseThings(p.thingModule, {
      culture: p.culture,
      kind: p.kind === "any" ? undefined : p.kind,
      era: p.era,
      fantastic: p.fantastic,
      tone: p.tone,
      people: p.people,
      owner: pack ? "pack" : (p.owner as "anyone" | "none"),
      pack: pack ? p.owner : undefined,
      section: pack ? p.ownerSection || undefined : undefined,
      describe: p.describe,
    });
  }

  /** §2: the sentence; the owner pack list loads once, then the sentence redraws with it. */
  private renderThingSentence(row: HTMLElement, module: ThingModule) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const state = this.thingState(module);
    if (state.owner === "pack" && !this.bynamePacksLoaded) {
      this.bynamePacksLoaded = true;
      void this.loadBynamePacks().then(() => this.renderContextRow());
    }
    for (const segment of thingSentence(module, state, this.bynamePacks)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      const choices = segment.field === "pack" ? async () => (await this.loadBynamePacks()).map((p) => ({ id: p.name, label: p.name })) : () => segment.choices;
      this.sentenceLink(sentence, segment.text, segment.title, choices, segment.current, (id) => {
        this.thingStates[module] = chooseThings(module, this.thingState(module), segment.field, id, this.bynamePacks);
        if (segment.field === "owner" && id === "pack") void this.loadBynamePacks().then(() => this.renderContextRow());
      });
    }
  }

  /** §2.3: the owner pack's draw through the word-list `//` path, by the `##` section; a missing pack runs with placeholders and a notice. */
  private async thingDraw(state: ThingSentenceState): Promise<{ draw?: (rng: () => number) => string | null; notices: string[]; packName?: string }> {
    if (state.owner !== "pack") return { notices: [] };
    const packs = await this.loadBynamePacks();
    const name = state.pack && packs.some((p) => p.name === state.pack) ? state.pack : undefined;
    if (!name) return { notices: [state.pack ? `Owner pack “${state.pack}” wasn't found; placeholders used.` : "No name packs found; placeholders used."] };
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    const folder = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    const { draw, notices } = await host.packDraw(name, normalizePath(`${folder}/${name}.md`));
    if (!draw) return { notices, packName: name };
    const headings = packs.find((p) => p.name === name)?.headings ?? [];
    return { draw: (rng) => draw(ownerSectionRequest(state, headings), "whole", rng), notices, packName: name };
  }

  /** GN §14: the finished strings (the description is part of the name); history "{module} · {era} · {culture}…". */
  private async runThings(module: ThingModule, state = this.thingState(module), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadSettlementSafeguards(THINGS_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, thingWordBlocked);
    const pack = await this.thingDraw(state);
    const result = generateThingNames({
      catalogue: await this.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      tone: state.tone,
      people: state.people,
      // A pack that can't be drawn runs with owner anyone (§14).
      owner: state.owner === "pack" && !pack.draw ? "anyone" : state.owner,
      draw: pack.draw,
      packName: pack.packName,
      describe: state.describe,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? thingHistoryLabel(module, state));
    this.setStatus([...problems, ...pack.notices, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §14: "{culture} · {kind menu}", or "{culture} · {module label}" when kind is Any. */
  private openSaveThingPreset(module: ThingModule) {
    const state = this.thingState(module);
    const info = THINGS_DATA.modules.find((m) => m.key === module)!;
    const name = [findThingCulture(state.culture)?.label ?? "General", findThingKind(state.kind)?.menu ?? info.label].join(" · ");
    const description = thingSentenceText(thingSentence(module, state, this.bynamePacks));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        thingModule: module,
        culture: state.culture,
        kind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        tone: state.tone,
        people: state.people,
        owner: state.owner === "pack" ? state.pack ?? "anyone" : state.owner,
        ownerSection: state.owner === "pack" ? state.section ?? "" : "",
        describe: state.describe,
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).thing);
    }).open();
  }

  /** §14: a named things preset, run as the module runs; history "{module label} · {preset}". */
  private async runThingPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { thing, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!thing) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.loadBynamePacks();
    await this.runThings(thing.thingModule, this.thingPresetState(thing), `${THINGS_DATA.modules.find((m) => m.key === thing.thingModule)!.label} · ${thing.packName}`, problems);
  }

  // ── Settlement kit (Settlement kit brief) ────────────────────────────────

  private kitPresetState(p: KitPreset): KitSentenceState {
    const base: KitSentenceState = {
      culture: p.culture,
      era: p.era,
      fantastic: p.fantastic,
      region: p.region === "all" ? undefined : p.region,
      size: p.size,
      position: p.position,
      tone: p.tone,
      contents: p.contents,
      detail: p.detail,
      people: p.people,
      ...(p.mixed ? { mixed: true } : {}),
      ...(p.mixed && p.dials ? { dials: p.dials } : {}),
      ...(p.extras?.length ? { extras: p.extras } : {}),
    };
    return chooseKit(base, "culture", base.culture);
  }

  /** §2: the sentence. */
  private renderKitSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of kitSentence(this.kitState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.kitState = chooseKit(this.kitState, segment.field, id);
      }, !!segment.muted);
    }
  }

  /** §10: each module's merged safeguards and the merged vocabulary, for one kit. */
  private async kitInputs(): Promise<{ safeguards: KitSafeguards; honourees: string[]; vocab: Awaited<ReturnType<NameForgeModal["loadSettlementVocabulary"]>>; notices: string[] }> {
    const route = await this.loadSettlementSafeguards();
    const street = await this.loadSettlementSafeguards(STREET_DATA.safeguards);
    const inn = await this.loadSettlementSafeguards(INN_DATA.safeguards);
    const building = await this.loadSettlementSafeguards(BUILDING_DATA.safeguards);
    const monument = await this.loadMonumentGuards();
    const group = await this.loadGroupSafeguards();
    const byname = await this.loadBynameSafeguards();
    const vessel = await this.loadVesselSafeguards();
    const realm = await this.loadRealmSafeguards();
    const event = await this.loadSettlementSafeguards(EVENT_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(route.safeguards, routeWordBlocked);
    const all = [route, street, inn, building, monument, group, byname, vessel, realm, event];
    return {
      safeguards: { route: route.safeguards, street: street.safeguards, inn: inn.safeguards, building: building.safeguards, monument: monument.safeguards, group: group.safeguards, byname: byname.safeguards, vessel: vessel.safeguards, realm: realm.safeguards, event: event.safeguards },
      honourees: monument.honourees,
      vocab,
      notices: [...new Set(all.flatMap((x) => x.notices))],
    };
  }

  /** §6: a new kit; history "settlement kit · {name} · {size} · {era} · {culture}" with the whole block. */
  private async runKit(state = this.kitState, label?: string, problems: string[] = [], seed?: number) {
    const seedOverride = seed ?? (this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined);
    const inputs = await this.kitInputs();
    const kit = generateKit({ catalogue: await this.readyCatalogue(), ...state, dials: dialsOf(state), seed: seedOverride, safeguards: inputs.safeguards, honourees: inputs.honourees, vocab: inputs.vocab.vocab });
    this.currentSeed = kit.options.seed;
    this.currentKit = kit;
    this.renderKitResult(kit);
    const count = kit.sections.reduce((n, sec) => n + sec.entries.length, 0);
    await this.recordGenerationHistory(count, label ? `${label} · ${kit.context.town}` : kitHistoryLabel(kit.context.town, kit.options), kitMarkdown(kit));
    this.setStatus([...problems, ...kit.notices, ...inputs.notices, ...inputs.vocab.notices].join(" "));
  }

  /** §8.4: one section redone with the same context; the note says what else was redone. */
  private async rerollKitSection(key: KitSectionKey) {
    if (!this.currentKit) return;
    const inputs = await this.kitInputs();
    const { kit, note } = rerollKit(this.currentKit, key, { safeguards: inputs.safeguards, honourees: inputs.honourees, vocab: inputs.vocab.vocab });
    this.currentKit = kit;
    this.renderKitResult(kit);
    this.setStatus([note ?? "", ...kit.notices].filter((x) => x).join(" "));
  }

  /** §9.3: the settlements folder: the setting, or the names folder plus /Settlements. */
  private settlementsFolder(): string {
    const set = this.plugin.settings.settlementsFolder?.trim();
    return normalizePath(set || `${this.getFolderPath() || DEFAULT_NAMES_FOLDER}/Settlements`);
  }

  /** §9.3: "{town}.md" (or "{town} 2.md" …) with frontmatter and the block; never overwrites; opens it. */
  private async createKitNote(kit: Kit) {
    const folder = this.settlementsFolder();
    await ensureVaultFolder(this.app, folder);
    // Pack names and biome marks brief §2: a kit note's name is free of every note in its folder, by file name and `packName`.
    const taken = await folderNoteNames(this.app, folder);
    const path = freeNotePath(folder, kit.context.town, (p) => !!this.app.vault.getAbstractFileByPath(normalizePath(p)) || !!nameClash(p.replace(/^.*\//, "").replace(/\.md$/, ""), taken));
    const file = await this.app.vault.create(normalizePath(path), kitNoteContent(kit));
    await this.app.workspace.getLeaf(false).openFile(file);
    this.setStatus(`Created ${file.path}.`);
  }

  /** §9.3: the command "Regenerate settlement from note": the same kit from a note's settings. */
  async showSettlementFromNote(settings: KitNoteSettings, problems: string[] = []) {
    this.kitState = chooseKit({ ...settings, region: settings.region === "all" ? undefined : settings.region }, "culture", settings.culture);
    this.switchSection("settlementKit");
    await this.runKit(this.kitState, undefined, problems, settings.seed);
  }

  /** §1.2: a kit's block from history, shown again without regenerating. */
  showKitBlock(block: string) {
    this.switchSection("settlementKit");
    if (!this.resultsEl) return;
    this.currentKit = null;
    this.resultsEl.empty();
    const view = this.resultsEl.createDiv({ cls: "nameforge-kit" });
    view.createEl("pre", { cls: "nameforge-kit__block", text: block });
    this.kitActions(block);
  }

  /** §9.1: the kit as headings and lists, each section with its reroll icon (§2.3). */
  private renderKitResult(kit: Kit) {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const view = this.resultsEl.createDiv({ cls: "nameforge-kit" });
    view.createDiv({ cls: "nameforge-kit__name", text: kit.context.town });
    view.createDiv({ cls: "nameforge-kit__summary", text: `${kit.summary.charAt(0).toUpperCase()}${kit.summary.slice(1)}.` });
    if (kit.ruler) {
      const ruler = view.createDiv({ cls: "nameforge-kit__ruler" });
      ruler.createSpan({ cls: "nameforge-kit__role", text: "Ruler: " });
      this.kitText(ruler, kit.ruler);
    }
    for (const section of kit.sections) {
      if (section.entries.length === 0) continue;
      const head = view.createDiv({ cls: "nameforge-kit__heading" });
      head.createSpan({ text: section.title });
      // The neighbours belong to the settlement's context, so they have no reroll.
      if (section.key !== "neighbours") {
        const reroll = head.createEl("button", { cls: "nameforge-modal__icon-action nameforge-kit__reroll", attr: { type: "button", title: `Reroll ${section.title.toLowerCase()}` } });
        setIcon(reroll, ICON_DICE);
        reroll.addEventListener("click", () => void this.rerollKitSection(section.key));
      }
      const list = view.createEl("ul", { cls: "nameforge-kit__list" });
      for (const e of section.entries) {
        const item = list.createEl("li");
        if (e.role) item.createSpan({ cls: "nameforge-kit__role", text: `${e.role}: ` });
        this.kitText(item, e.text);
        if (e.through) item.createSpan({ cls: "nameforge-kit__note", text: " (through the town)" });
      }
    }
    this.kitActions(kitMarkdown(kit), kit);
  }

  /** Placeholders muted, as in the other modules' results. */
  private kitText(el: HTMLElement, text: string) {
    for (const part of text.split(/(\[[^\]]+\])/)) {
      if (!part) continue;
      if (part.startsWith("[")) el.createSpan({ cls: "nameforge-modal__placeholder-part", text: part });
      else el.appendText(part);
    }
  }

  /** §2.3: Insert, Copy and Create note, beside the seed. */
  private kitActions(block: string, kit?: Kit) {
    if (!this.resultsEl) return;
    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });
    this.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));
    const buttons = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const button = (icon: string, title: string, run: () => void) => {
      const b = buttons.createEl("button", { cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg", attr: { type: "button", title } });
      setIcon(b, icon);
      b.addEventListener("click", run);
      return b;
    };
    button(ICON_TEXT_INSERT, "Insert", () => this.insertPlainText(block));
    button(ICON_SEED_COPY, "Copy", () => {
      void navigator.clipboard.writeText(block).then(() => this.setStatus("Copied."));
    });
    if (kit) button(ICON_CREATE_PACKS, "Create note", () => void this.createKitNote(kit));
    if (this.panelMode) {
      const history = this.resultsEl.createEl("button", { cls: "nameforge-modal__panel-action", attr: { type: "button" } });
      setIcon(history.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_PREVIOUS_GENERATIONS);
      history.createSpan({ cls: "nameforge-modal__panel-action-label", text: "previous generations" });
      history.addEventListener("click", () => new PreviousGenerationsModal(this.app, this).open());
    }
  }

  /** §11: "{culture} · settlement kit", described by the sentence. */
  private openSaveKitPreset() {
    const state = this.kitState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const name = [culture, SECTION_LABELS.settlementKit].join(" · ");
    const description = kitSentenceText(kitSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        region: state.region ?? "all",
        era: state.era,
        fantastic: state.fantastic,
        size: state.size,
        position: state.position,
        tone: state.tone,
        contents: state.contents,
        detail: state.detail,
        people: state.people,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).kit);
    }).open();
  }

  /** §11: a kit preset, run as the module runs; history "settlement kit · {preset} · {name}". */
  private async runKitPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { kit, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!kit) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runKit(this.kitPresetState(kit), `${SECTION_LABELS.settlementKit} · ${kit.packName}`, problems);
  }

  // ── Buildings and landmarks (Buildings brief) ────────────────────────────

  private buildingPresetState(p: BuildingPreset): BuildingSentenceState {
    const base: BuildingSentenceState = {
      culture: p.culture,
      kind: p.buildingKind === "any" ? undefined : p.buildingKind,
      era: p.era,
      fantastic: p.fantastic,
      region: p.region === "all" ? undefined : p.region,
      setting: p.buildingSetting,
      tone: p.tone,
      people: p.people,
      series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
    };
    return chooseBuilding(base, "kind", base.kind);
  }

  /** §2: the sentence. */
  private renderBuildingSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of buildingSentence(this.buildingState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.buildingState = chooseBuilding(this.buildingState, segment.field, id);
      }, !!segment.muted);
    }
  }

  /** GN §14: the finished strings only; history "buildings and landmarks · {era} · {culture}…". */
  private async runBuildings(state = this.buildingState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadSettlementSafeguards(BUILDING_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, buildingWordBlocked);
    const result = generateBuildingNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      setting: state.setting,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? buildingHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §13: "{culture} · {kind or buildings and landmarks}", described by the sentence. */
  private openSaveBuildingPreset() {
    const state = this.buildingState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const kind = BUILDING_KINDS.find((k) => k.key === state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS.buildingNames].join(" · ");
    const description = buildingSentenceText(buildingSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        region: state.region ?? "all",
        buildingKind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        buildingSetting: state.setting,
        tone: state.tone,
        people: state.people,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).building);
    }).open();
  }

  /** §13: a building preset, run as the module runs; history "buildings and landmarks · {preset}". */
  private async runBuildingPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { building, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!building) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runBuildings(this.buildingPresetState(building), `${SECTION_LABELS.buildingNames} · ${building.packName}`, problems);
  }

  // ── Monuments and statues (Monuments brief) ──────────────────────────────

  /** §13.6: the monument safeguard lists merged with every settlement safeguard pack, and the honourees the packs add. */
  private async loadMonumentGuards(): Promise<{ safeguards?: GroupSafeguards; honourees: string[]; notices: string[] }> {
    const guards = await this.loadSettlementSafeguards(defaultMonumentSafeguards());
    const honourees: string[] = [];
    for (const file of this.namesFolderNotes()) {
      const content = await this.app.vault.cachedRead(file);
      if (isSettlementSafeguardPackContent(content)) honourees.push(...honoureesFromPack(content));
    }
    return { ...guards, honourees };
  }

  private monumentPresetState(p: MonumentPreset): MonumentSentenceState {
    const base: MonumentSentenceState = {
      culture: p.culture,
      kind: p.monumentKind === "any" ? undefined : p.monumentKind,
      era: p.era,
      fantastic: p.fantastic,
      region: p.region === "all" ? undefined : p.region,
      setting: p.monumentSetting,
      tone: p.tone,
      people: p.people,
      nearby: p.nearby,
      series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
    };
    return chooseMonument(base, "kind", base.kind);
  }

  /** §2: the sentence. */
  private renderMonumentSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of monumentSentence(this.monumentState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.monumentState = chooseMonument(this.monumentState, segment.field, id);
      }, !!segment.muted);
    }
  }

  /** GN §14: the finished strings only; history "monuments and statues · {era} · {culture}…". With what's named
   * after them on, each name is followed by a colon and its two nearby names. */
  private async runMonuments(state = this.monumentState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadMonumentGuards();
    const streetGuards = await this.loadSettlementSafeguards(STREET_DATA.safeguards);
    const innGuards = await this.loadSettlementSafeguards(INN_DATA.safeguards);
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, monumentWordBlocked);
    const result = generateMonumentNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      setting: state.setting,
      tone: state.tone,
      people: state.people,
      nearby: state.nearby,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      honourees: guards.honourees,
      streetSafeguards: streetGuards.safeguards,
      innSafeguards: innGuards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => {
        const text = n.nearby.length > 0 ? `${n.text}: ${n.nearby.join(", ")}` : n.text;
        return { text, hasPlaceholder: text.includes("["), etymology: "" } as GeneratedName;
      }),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? monumentHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §14.5: "{culture} · {kind or monuments and statues}", described by the sentence. */
  private openSaveMonumentPreset() {
    const state = this.monumentState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const kind = MONUMENT_KINDS.find((k) => k.key === state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS.monumentNames].join(" · ");
    const description = monumentSentenceText(monumentSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        region: state.region ?? "all",
        monumentKind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        monumentSetting: state.setting,
        tone: state.tone,
        people: state.people,
        nearby: state.nearby,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).monument);
    }).open();
  }

  /** §14.5: a monument preset, run as the module runs; history "monuments and statues · {preset}". */
  private async runMonumentPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { monument, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!monument) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runMonuments(this.monumentPresetState(monument), `${SECTION_LABELS.monumentNames} · ${monument.packName}`, problems);
  }

  // ── Streets and districts (Streets brief) ────────────────────────────────

  private streetPresetState(p: StreetPreset): StreetSentenceState {
    const base: StreetSentenceState = {
      culture: p.culture,
      kind: p.streetKind === "any" ? undefined : p.streetKind,
      function: p.function === "any" ? undefined : p.function,
      era: p.era,
      fantastic: p.fantastic,
      region: p.region === "all" ? undefined : p.region,
      size: p.size,
      dialect: p.dialect,
      tone: p.tone,
      people: p.people,
      series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
    };
    return chooseStreet(base, "function", base.function);
  }

  /** §2: the sentence. */
  private renderStreetSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of streetSentence(this.streetState, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.streetState = chooseStreet(this.streetState, segment.field, id);
      }, !!segment.muted);
    }
  }

  /** GN §14: the finished strings only; history "streets and districts · {era} · {culture}…". */
  private async runStreets(state = this.streetState, label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const monumentGuards = await this.loadMonumentGuards();
    const guards = await this.loadSettlementSafeguards(STREET_DATA.safeguards);
    const routeGuards = await this.loadSettlementSafeguards();
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, streetWordBlocked);
    const result = generateStreetNames({
      catalogue: await this.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      function: state.function,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      size: state.size,
      dialect: state.dialect,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      routeSafeguards: routeGuards.safeguards,
      landmarkSafeguards: (await this.loadSettlementSafeguards(BUILDING_DATA.safeguards)).safeguards,
      monumentSafeguards: monumentGuards.safeguards,
      honourees: monumentGuards.honourees,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? streetHistoryLabel(state));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §14: "{culture} · {kind or streets and districts}", described by the sentence. */
  private openSaveStreetPreset() {
    const state = this.streetState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const kind = STREET_KINDS.find((k) => k.key === state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS.streetNames].join(" · ");
    const description = streetSentenceText(streetSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        region: state.region ?? "all",
        streetKind: state.kind ?? "any",
        function: state.function ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        size: state.size,
        dialect: state.dialect,
        tone: state.tone,
        people: state.people,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).street);
    }).open();
  }

  /** §14: a street preset, run as the module runs; history "streets and districts · {preset}". */
  private async runStreetPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { street, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!street) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runStreets(this.streetPresetState(street), `${SECTION_LABELS.streetNames} · ${street.packName}`, problems);
  }

  /** §13: "{culture} · {kind or route names}", described by the sentence. */
  private openSaveRoutePreset() {
    const state = this.routeState;
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const kind = findRouteKind(state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS.routeNames].join(" · ");
    const description = routeSentenceText(routeSentence(state));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        culture: state.culture,
        region: state.region ?? "all",
        routeKind: state.kind ?? "any",
        era: state.era,
        fantastic: state.fantastic,
        tone: state.tone,
        people: state.people,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
        ...(state.scale && state.scale !== "any" ? { scale: state.scale } : {}),
        ...(state.ftl && state.ftl !== "any" ? { ftl: state.ftl } : {}),
      });
      return this.writePreset(presetName, content, (existing) => !!parseModulePreset(existing, presetName).route);
    }).open();
  }

  /** §13: a route preset, run as the module runs; history "route names · {preset}". */
  private async runRoutePreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { route, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!route) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runRoutes(this.routePresetState(route), `${SECTION_LABELS.routeNames} · ${route.packName}`, problems);
  }

  // ── Seas and coasts (Seas and coasts brief) ───────────────────────────────

  /** §2: a waters module's choices, session only. */
  private watersState(module: WatersModule): WatersSentenceState {
    return (this.watersStates[module] ??= defaultWatersState(module));
  }

  private watersPresetState(p: WatersPreset): WatersSentenceState {
    return chooseWaters(
      {
        culture: p.culture,
        kind: p.waterKind === "any" ? undefined : p.waterKind,
        ...(p.waterClass ? { kindClass: p.waterClass } : {}),
        era: p.era,
        where: p.where,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        biome: p.biome === "any" ? undefined : p.biome,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
        scale: p.scale,
        medium: p.medium,
        register: p.register,
      },
      "culture",
      p.culture,
      p.watersModule,
    );
  }

  /** §2: the module's sentence. */
  private renderWatersSentence(row: HTMLElement, module: WatersModule) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    this.refreshBiomes();
    for (const segment of watersSentence(this.watersState(module), module, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.watersStates[module] = chooseWaters(this.watersState(module), segment.field, id, module);
      }, !!segment.muted);
    }
  }

  /** GN §14: the finished strings only; history "{module} · {era or scale} · {culture}…". */
  private async runWaters(module: WatersModule, state = this.watersState(module), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadSettlementSafeguards({ block: module === "hyperspaceCharts" ? WATERS_DATA.safeguards.hyper : WATERS_DATA.safeguards.earthly, flag: [], flagListBlocks: false });
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, watersWordBlocked);
    const result = generateWatersNames({
      catalogue: await this.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      ...(state.kindClass ? { kindClass: state.kindClass } : {}),
      era: state.era,
      where: state.where,
      fantastic: state.fantastic,
      region: state.region,
      biome: state.biome,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      scale: state.scale,
      medium: state.medium,
      register: state.register,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? watersHistoryLabel(module, state, SECTION_LABELS[module], this.catalogue()));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  /** §15: "{culture} · {module}", described by the sentence. */
  private openSaveWatersPreset(module: WatersModule) {
    const state = this.watersState(module);
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const name = [culture, SECTION_LABELS[module]].join(" · ");
    const description = watersSentenceText(watersSentence(state, module, this.catalogue()));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        watersModule: module,
        culture: state.culture,
        waterKind: state.kind ?? "any",
        ...(state.kindClass ? { waterClass: state.kindClass } : {}),
        era: state.era,
        where: state.where,
        fantastic: state.fantastic,
        region: state.region ?? "all",
        biome: state.biome ?? "any",
        tone: state.tone,
        people: state.people,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
        scale: state.scale ?? "any",
        medium: state.medium,
        register: state.register,
      });
      return this.writePreset(presetName, content, (existing) => parseModulePreset(existing, presetName).waters?.watersModule === module);
    }).open();
  }

  /** §15: a waters preset, run as its module runs; history "{module} · {preset}". */
  private async runWatersPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { waters, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!waters) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runWaters(waters.watersModule, this.watersPresetState(waters), `${SECTION_LABELS[waters.watersModule]} · ${waters.packName}`, problems);
  }

  // ── Wild lands (Wild lands brief) ─────────────────────────────────────────

  /** §2.4: a terrain module's choices, session only. */
  private wildsState(module: WildsLikeModule): WildsSentenceState {
    return (this.wildsStates[module] ??= defaultWildsState(module));
  }

  /** §2: the module's sentence. */
  private renderWildsSentence(row: HTMLElement, module: WildsLikeModule) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    this.refreshBiomes();
    for (const segment of wildsSentence(this.wildsState(module), module, this.catalogue())) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.wildsStates[module] = chooseWilds(this.wildsState(module), segment.field, id, module, this.catalogue());
      }, !!segment.muted);
    }
  }

  private wildsPresetState(p: WildsPreset): WildsSentenceState {
    return chooseWilds(
      {
        culture: p.culture,
        kind: p.wildsKind === "any" ? undefined : p.wildsKind,
        ...(p.wildsClass ? { kindClass: p.wildsClass } : {}),
        era: p.era,
        where: p.where,
        ...(p.wildsScale ? { scale: p.wildsScale } : {}),
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        biome: p.biome === "any" ? undefined : p.biome,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...(p.mixed ? { mixed: true } : {}),
        ...(p.mixed && p.dials ? { dials: p.dials } : {}),
        ...(p.extras?.length ? { extras: p.extras } : {}),
      },
      "culture",
      p.culture,
      p.wildsModule,
    );
  }

  /** §14: "{culture} · {module}", described by the sentence. */
  private openSaveWildsPreset(module: WildsLikeModule) {
    const state = this.wildsState(module);
    const culture = findRouteCulture(state.culture)?.label ?? "General";
    const name = [culture, SECTION_LABELS[module]].join(" · ");
    const description = wildsSentenceText(wildsSentence(state, module, this.catalogue()));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        wildsModule: module,
        culture: state.culture,
        wildsKind: state.kind ?? "any",
        ...(state.kindClass ? { wildsClass: state.kindClass } : {}),
        era: state.era,
        where: state.where,
        ...(state.scale && state.scale !== "any" ? { wildsScale: state.scale } : {}),
        fantastic: state.fantastic,
        region: state.region ?? "all",
        biome: state.biome ?? "any",
        tone: state.tone,
        people: state.people,
        series: state.series,
        ...(state.mixed ? { mixed: true } : {}),
        ...(state.mixed && state.dials ? { dials: state.dials } : {}),
        ...(state.extras?.length ? { extras: state.extras } : {}),
      });
      return this.writePreset(presetName, content, (existing) => parseModulePreset(existing, presetName).wilds?.wildsModule === module);
    }).open();
  }

  /** §14: a wild lands preset, run as its module runs; history "{module} · {preset}". */
  private async runWildsPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { wilds, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!wilds) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runWilds(wilds.wildsModule, this.wildsPresetState(wilds), `${SECTION_LABELS[wilds.wildsModule]} · ${wilds.packName}`, problems);
  }

  /** The finished strings only; history "{module} · {era} · {culture}…". */
  private async runWilds(module: WildsLikeModule, state = this.wildsState(module), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadSettlementSafeguards({ block: wildsDataOf(module).safeguards[module], flag: [], flagListBlocks: false });
    const vocab = await this.loadSettlementVocabulary(guards.safeguards, wildsWordBlocked);
    const result = generateWildsNames({
      catalogue: await this.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      ...(state.kindClass ? { kindClass: state.kindClass } : {}),
      era: state.era,
      where: state.where,
      ...(state.scale && state.scale !== "any" ? { scale: state.scale } : {}),
      fantastic: state.fantastic,
      region: state.region,
      biome: state.biome,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? wildsHistoryLabel(module, state, SECTION_LABELS[module], this.catalogue()));
    this.setStatus([...problems, ...result.notices, ...guards.notices, ...vocab.notices].join(" "));
  }

  // ── Ships and spacecraft (Ships brief) ────────────────────────────────────

  /** §2.4: a vessel module's choices, session only. */
  private vesselState(module: VesselModule): VesselSentenceState {
    return (this.vesselStates[module] ??= defaultVesselState(module));
  }

  private vesselPresetState(p: VesselPreset): VesselSentenceState {
    return {
      culture: p.culture,
      function: p.function === "any" ? undefined : p.function,
      technology: p.technology,
      genre: p.genre,
      fantastic: p.fantastic,
      style: p.style,
      tone: p.tone,
      prefixes: p.prefixes,
      people: p.people,
      series: p.series,
      ...(p.naming ? { naming: p.naming } : {}),
    };
  }

  /** §2: the module's sentence. */
  private renderVesselSentence(row: HTMLElement, module: VesselModule) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    for (const segment of vesselSentence(this.vesselState(module), module)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.vesselStates[module] = chooseVessel(this.vesselState(module), segment.field, id, module);
      });
    }
  }

  /** GN §14: the finished strings only; history "{module} · {setting} · {culture} · {technology}…". */
  private async runVessels(module: VesselModule, state = this.vesselState(module), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadVesselSafeguards(module);
    const result = generateVesselNames({
      catalogue: await this.readyCatalogue(),
      module,
      culture: state.culture,
      naming: state.naming,
      function: state.function,
      technology: state.technology,
      genre: state.genre,
      fantastic: state.fantastic,
      style: state.style,
      tone: state.tone,
      prefixes: state.prefixes,
      people: state.people,
      series: state.series && (!!state.function || state.naming === "types"),
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    const history = label ?? vesselHistory(module, state, SECTION_LABELS[module]);
    await this.recordGenerationHistory(result.names.length, history);
    this.setStatus([...problems, ...result.notices, ...guards.notices].join(" "));
  }

  /** §14.5: every vessel safeguard pack in the names folder, merged with the built-in lists. */
  private async loadVesselSafeguards(module?: VesselModule): Promise<{ safeguards?: GroupSafeguards; notices: string[] }> {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    const packs = [];
    for (const child of folder?.children ?? []) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      const content = await this.app.vault.cachedRead(child);
      if (isVesselSafeguardPackContent(content)) packs.push(parseSafeguardPack(content));
    }
    if (packs.length === 0) return { notices: [] };
    // Aircraft and land brief §14.1: the new modules' own lists, with the pack's words added.
    const g = module === "aircraft" || module === "landVehicles" ? AIR_LAND.safeguards : VESSEL_DATA.safeguards;
    const { notices, block, flag, flagBlocks } = mergeSafeguards({ blockList: g.block, flagList: g.flag, flagListBlocks: g.flagListBlocks }, packs);
    return { safeguards: { block, flag, flagListBlocks: flagBlocks }, notices };
  }

  /** §15: "{culture} · {function or module}", described by the sentence. */
  private openSaveVesselPreset(module: VesselModule) {
    const state = this.vesselState(module);
    const culture = VESSEL_CULTURES.find((c) => c.key === state.culture)?.label ?? "General";
    const fn = moduleFunctions(module).find((f) => f.key === state.function);
    const name = [culture, fn ? fn.menu : SECTION_LABELS[module]].join(" · ");
    const description = vesselSentenceText(vesselSentence(state, module));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        vesselModule: module,
        culture: state.culture,
        function: state.function ?? "any",
        technology: state.technology,
        genre: state.genre,
        fantastic: state.fantastic,
        style: state.style,
        tone: state.tone,
        prefixes: state.prefixes,
        people: state.people,
        series: state.series && (!!state.function || state.naming === "types"),
        ...(state.naming ? { naming: state.naming } : {}),
      });
      return this.writePreset(presetName, content, (existing) => parseModulePreset(existing, presetName).vessel?.vesselModule === module);
    }).open();
  }

  /** §15: a vessel preset, run as its module runs; history "{module} · {preset}". */
  private async runVesselPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { vessel, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!vessel) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runVessels(vessel.vesselModule, this.vesselPresetState(vessel), `${SECTION_LABELS[vessel.vesselModule]} · ${vessel.packName}`, problems);
  }

  // ── Bynames and titles (Bynames brief) ────────────────────────────────────

  /** §2.5: a bynames module's choices, session only. */
  private bynameState(module: BynameModule): BynameSentenceState {
    return (this.bynameStates[module] ??= { ...DEFAULT_BYNAME_STATE });
  }

  /** §2.2: the vault's people packs (not place packs, word lists or recipes) and their `##` headings. */
  private async loadBynamePacks(): Promise<BynamePackInfo[]> {
    const index = await this.scanFolderPacks();
    const packs = index
      .filter((e) => !e.parsed.template && ["breakdownPack", "listPack", "compoundPack", "mixPack"].includes(e.parsed.packType))
      .map((e) => ({
        name: e.path.split("/").pop()!.replace(/\.md$/i, ""),
        headings:
          e.parsed.packType === "compoundPack" ? compoundTitles(compoundPartData(e.parsed)) : (e.parsed.sectioned?.sections ?? []).map((s) => s.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    this.bynamePacks = packs;
    return packs;
  }

  /** §2: the module's sentence; the pack list loads once, then the sentence redraws with it. */
  private renderBynameSentence(row: HTMLElement, module: BynameModule) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const state = this.bynameState(module);
    if (state.source === "pack" && !this.bynamePacksLoaded) {
      this.bynamePacksLoaded = true;
      void this.loadBynamePacks().then(() => this.renderContextRow());
    }
    for (const segment of bynameSentence(state, module, this.bynamePacks)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      const choices = segment.field === "pack" ? async () => (await this.loadBynamePacks()).map((p) => ({ id: p.name, label: p.name })) : () => segment.choices;
      this.sentenceLink(sentence, segment.text, segment.title, choices, segment.current, (id) => {
        const next = chooseByname(this.bynameState(module), segment.field, id, module);
        // §2.2: the pack defaults to the first; it is remembered once the source is pack.
        if (segment.field === "source" && next.source === "pack" && !next.pack) next.pack = this.bynamePacks[0]?.name;
        this.bynameStates[module] = next;
        if (segment.field === "source" && next.source === "pack") void this.loadBynamePacks().then(() => this.renderContextRow());
      });
    }
  }

  /** §2.4: the pack's draw through the word-list `//` path, with the section by role and sex. */
  private async bynameDraw(state: BynameSentenceState): Promise<{ draw?: BynameOptions["draw"]; notices: string[]; packName?: string }> {
    if (state.source !== "pack") return { notices: [] };
    const packs = await this.loadBynamePacks();
    const name = state.pack ?? packs[0]?.name;
    if (!name) return { notices: ["No name packs found; placeholders used."] };
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), undefined, this.catalogue());
    const folder = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    const { draw, notices } = await host.packDraw(name, normalizePath(`${folder}/${name}.md`));
    if (!draw) return { notices, packName: name };
    const headings = packs.find((p) => p.name === name)?.headings ?? [];
    return {
      draw: (role, sex, rng) => draw(bynameSectionRequest(state, headings, role, sex), "whole", rng),
      notices,
      packName: name,
    };
  }

  /** §13: the finished strings only; history "{module} · {setting} · {culture}…". */
  private async runBynames(module: BynameModule, state = this.bynameState(module), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadBynameSafeguards();
    const pack = await this.bynameDraw(state);
    const result = generateBynames({
      catalogue: await this.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      genre: state.genre,
      fantastic: state.fantastic,
      tone: state.tone,
      language: effectiveLanguage(state, module),
      gender: state.gender,
      length: state.length,
      // A pack that can't be drawn runs with placeholders (§12).
      source: state.source === "pack" && !pack.draw ? "placeholder" : state.source,
      people: state.people === "invented" ? "placeholders" : state.people,
      draw: pack.draw,
      packName: pack.packName,
      count: this.generationCount,
      seed: seedOverride,
      safeguards: guards.safeguards,
    });
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    const history = label ?? bynameHistoryLabel(module, state.genre, state.fantastic, state.culture, state.tone, effectiveLanguage(state, module));
    await this.recordGenerationHistory(result.names.length, history);
    this.setStatus([...problems, ...pack.notices, ...result.notices, ...guards.notices].join(" "));
  }

  /** §11.7: every byname safeguard pack in the names folder, merged with the built-in lists. */
  private async loadBynameSafeguards(): Promise<{ safeguards?: GroupSafeguards; notices: string[] }> {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    const packs = [];
    for (const child of folder?.children ?? []) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      const content = await this.app.vault.cachedRead(child);
      if (isBynameSafeguardPackContent(content)) packs.push(parseSafeguardPack(content));
    }
    if (packs.length === 0) return { notices: [] };
    const g = BYNAMES_DATA.safeguards;
    const { notices, block, flag, flagBlocks } = mergeSafeguards({ blockList: g.block, flagList: g.flag, flagListBlocks: g.flagListBlocks }, packs);
    return { safeguards: { block, flag, flagListBlocks: flagBlocks }, notices };
  }

  /** §12: "{culture} · {kind or module}", described by the sentence. */
  private openSaveBynamePreset(module: BynameModule) {
    const state = this.bynameState(module);
    const culture = BYNAME_CULTURES_5C.find((c) => c.key === state.culture)?.label ?? "General";
    const kind = moduleKinds(module).find((k) => k.key === state.kind);
    const name = [culture, kind ? kind.menu : SECTION_LABELS[module]].join(" · ");
    const description = bynameSentenceText(bynameSentence(state, module, this.bynamePacks));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        bynameModule: module,
        culture: state.culture,
        kind: state.kind ?? "any",
        genre: state.genre,
        fantastic: state.fantastic,
        tone: state.tone,
        language: effectiveLanguage(state, module),
        gender: state.gender,
        length: state.length,
        source: state.source,
        people: state.people === "invented" ? "placeholders" : state.people,
        ...(state.source === "pack" && state.pack ? { pack: state.pack } : {}),
        section: state.section ?? "gender",
      });
      return this.writePreset(presetName, content, (existing) => parseModulePreset(existing, presetName).byname?.bynameModule === module);
    }).open();
  }

  /** §12: a byname preset, run as its module runs; history "{module} · {preset}". */
  private async runBynamePreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { byname, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (!byname) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runBynames(byname.bynameModule, bynamePresetState(byname), `${SECTION_LABELS[byname.bynameModule]} · ${byname.packName}`, problems);
  }

  /** Group brief §13: a group preset, run as its module runs; history "{module} · {preset}". */
  private async runGroupPreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { group, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    const family = group ? findFamily(group.family) : undefined;
    if (!group || !family) {
      this.setStatus(problems.join(" "));
      return;
    }
    await this.runGroupNames(family, groupPresetState(group), `${family.label} · ${group.packName}`, problems);
  }

  /** Presets brief §8.1: the Save as preset button, for the modules that have presets. */
  private refreshSavePreset() {
    const section = this.activeSection;
    this.savePresetButton?.toggle(
      section === "tribalNames" ||
        !!familyForSection(section) ||
        BYNAME_SECTIONS.includes(section) ||
        VESSEL_SECTIONS.includes(section) ||
        WATERS_SECTIONS.includes(section) ||
        WILDS_LIKE_SECTIONS.includes(section) ||
        section === "realms" ||
        section === "peoplesTongues" ||
        section === "routeNames" ||
        section === "streetNames" ||
        section === "innNames" ||
        section === "buildingNames" ||
        section === "monumentNames" ||
        (section === "settlementNames" && this.settlementPresetable()) ||
        section === "settlementKit" ||
        section === "eventNames" ||
        section === "moneyNames" ||
        section === "calendarNames" ||
        section === "skyNames" ||
        THING_SECTIONS.includes(section) ||
        section === "deityNames" ||
        section === "sacredPlaces" ||
        !!COLONIAL_SECTION_PART[section] ||
        (section === "placeShapes" && !this.placeIsRivers()),
    );
  }

  /** Presets brief §8.2: the dialogue, prefilled from the module's choices and sentence. */
  private async openSavePreset() {
    if (this.activeSection === "settlementNames") {
      await this.openSaveSettlementPreset();
      return;
    }
    const groupFamily = familyForSection(this.activeSection);
    if (groupFamily) {
      this.openSaveGroupPreset(groupFamily);
      return;
    }
    if (BYNAME_SECTIONS.includes(this.activeSection)) {
      this.openSaveBynamePreset(this.activeSection as BynameModule);
      return;
    }
    if (VESSEL_SECTIONS.includes(this.activeSection)) {
      this.openSaveVesselPreset(this.activeSection as VesselModule);
      return;
    }
    if (WILDS_LIKE_SECTIONS.includes(this.activeSection)) {
      this.openSaveWildsPreset(this.activeSection as WildsLikeModule);
      return;
    }
    if (WATERS_SECTIONS.includes(this.activeSection)) {
      this.openSaveWatersPreset(this.activeSection as WatersModule);
      return;
    }
    if (this.activeSection === "realms") {
      this.openSaveRealmPreset();
      return;
    }
    if (this.activeSection === "peoplesTongues") {
      this.openSavePeoplePreset();
      return;
    }
    if (this.activeSection === "routeNames") {
      this.openSaveRoutePreset();
      return;
    }
    if (this.activeSection === "streetNames") {
      this.openSaveStreetPreset();
      return;
    }
    if (this.activeSection === "innNames") {
      this.openSaveInnPreset();
      return;
    }
    if (this.activeSection === "buildingNames") {
      this.openSaveBuildingPreset();
      return;
    }
    if (this.activeSection === "monumentNames") {
      this.openSaveMonumentPreset();
      return;
    }
    if (this.activeSection === "settlementKit") {
      this.openSaveKitPreset();
      return;
    }
    if (this.activeSection === "eventNames") {
      this.openSaveEventPreset();
      return;
    }
    if (this.activeSection === "moneyNames") {
      this.openSaveMoneyPreset();
      return;
    }
    if (this.activeSection === "calendarNames" || this.activeSection === "skyNames") {
      this.openSaveTimePreset(this.activeSection === "skyNames" ? "sky" : "calendar");
      return;
    }
    if (THING_SECTIONS.includes(this.activeSection)) {
      this.openSaveThingPreset(thingModuleOfSection(this.activeSection)!);
      return;
    }
    if (this.activeSection === "deityNames" || this.activeSection === "sacredPlaces") {
      this.openSaveDeityPreset(this.activeSection === "sacredPlaces");
      return;
    }
    if (this.activeSection !== "tribalNames") {
      await this.openSavePlacePreset();
      return;
    }
    const custom = await this.loadCustomBiomes();
    const state = this.tribalState();
    const tradition = findTradition(state.tradition) ?? TRIBAL_TRADITIONS[0];
    const biome = this.catalogue().find(state.biome);
    const name = `${tradition.label} · ${biome ? biomeInline(biome) : "homeland"}`;
    const description = tribalSentenceText(tribalSentence(state, this.tribalLimits(custom)));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        tradition: state.tradition,
        biome: biome ? (biome.custom ? `[[${biome.label}]]` : biome.id) : "homeland",
        terrain: state.terrain || "any",
        register: state.register,
        groupType: state.groupType ?? "any",
        perspective: state.perspective ?? "any",
        hostile: !!state.hostile,
      });
      return this.writePreset(presetName, content, (existing) => isModulePresetContent(existing) && !!parseModulePreset(existing, presetName).preset);
    }).open();
  }

  /**
   * Wizard retirement brief §4: native place names (British or a world culture), exploration and
   * expansion save as module presets, with the closing choice and each slot's source.
   */
  private async openSavePlacePreset() {
    const custom = await this.loadCustomBiomes();
    const colonialPart = COLONIAL_SECTION_PART[this.activeSection];
    if (!colonialPart && !(this.activeSection === "placeShapes" && !this.placeIsRivers())) return;
    const biomeText = (found: Biome | undefined) => (found ? (found.custom ? `[[${found.label}]]` : found.id) : "");
    let name: string;
    let description: string;
    let make: (presetName: string, text: string) => string;
    let owns: (existing: string, presetName: string) => boolean;
    if (colonialPart) {
      const state = this.colonialPlaceState(colonialPart);
      const found = this.catalogue().find(state.land.biome);
      const part = colonialPart === "2" ? "new-land" : "established";
      const t = COLONIAL_TRADITIONS.find((x) => x.id === (state.tradition ?? "general"))!;
      const sentence = slotSentence(slotPartOf(colonialPart), state.sources);
      name = `${traditionLabel(colonialPart, t.id, t.label)} · ${SECTION_LABELS[this.activeSection]}`;
      description = `${wizardSentenceText(part, { tradition: t.id, context: state.context, biome: found?.id, terrain: state.land.terrain, aliens: state.aliens }, custom)}.${sentence ? ` ${slotSegmentsText(sentence)}` : ""}`;
      const contextId = state.context ?? CONTEXT_PHRASES[colonialPart][0][0];
      make = (presetName, text) => modulePresetContent(colonialPresetOf(colonialPart, state, contextId, { packName: presetName, description: text, biome: biomeText(found) }));
      owns = (existing, presetName) => !!(colonialPart === "2" ? parseModulePreset(existing, presetName).exploration : parseModulePreset(existing, presetName).expansion);
    } else if (this.placeIsBritain()) {
      const state = this.britishPlaceState();
      const found = this.catalogue().find(state.land.biome);
      const sentence = slotSentence("organic", state.sources);
      name = `British · ${SECTION_LABELS.placeShapes}`;
      description = `${wizardSentenceText("organic", { region: state.region, biome: found?.id, terrain: state.land.terrain }, custom)}.${sentence ? ` ${slotSegmentsText(sentence)}` : ""}`;
      make = (presetName, text) => modulePresetContent(britishPresetOf(state, { packName: presetName, description: text, biome: biomeText(found) }));
      owns = (existing, presetName) => !!parseModulePreset(existing, presetName).nativePlace;
    } else {
      const state = this.worldPlaceState();
      const culture = findCulture(state.culture);
      const era = findEra(culture, state.era);
      const found = this.catalogue().find(state.land.biome);
      name = `${culture.label} · ${SECTION_LABELS.placeShapes}`;
      description = `${culture.label} place names${culture.eras.length > 1 ? ` from the ${era.label} era` : ""}${found ? `, set in ${found.phrase}` : ""}.`;
      make = (presetName, text) => modulePresetContent(worldPresetOf(state, era.id, { packName: presetName, description: text, biome: biomeText(found) }));
      owns = (existing, presetName) => !!parseModulePreset(existing, presetName).nativePlace;
    }
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      return this.writePreset(presetName, make(presetName, text), (existing) => owns(existing, presetName));
    }).open();
  }

  // ── The place-name modules' states, runs and presets (Wizard retirement brief §4) ──

  private britishPlaceState(): BritishPlaceState {
    return { region: this.selectedRegion, land: this.land("britain"), sources: this.placeSlots };
  }

  private worldPlaceState(): WorldPlaceState {
    const key = this.worldLandKey();
    return { culture: this.worldCulture, era: this.worldEras[this.worldCulture], land: key ? this.land(key) : DEFAULT_LAND };
  }

  private colonialPlaceState(part: ColonialPart): ColonialPlaceState {
    return {
      tradition: this.selectedTradition[part],
      context: this.selectedContext[part],
      aliens: this.colonialAliens[part],
      land: this.land(`colonial:${part}`),
      sources: this.colonialSlots[part],
    };
  }

  /** A preset's "[[Salt Marshes]]" biome link, as the land's biome: the pack's path (as the tribal preset does). */
  private async presetLand(land: PlaceLand, from: string): Promise<PlaceLand> {
    if (!land.biome?.startsWith("[[")) return land;
    const name = land.biome.slice(2, -2);
    const target = this.app.metadataCache.getFirstLinkpathDest(name, from);
    const found = (await this.loadCustomBiomes()).find((b) => b.custom?.path === target?.path || b.label === name);
    return { ...land, biome: found?.custom?.path };
  }

  private placeRunOptions(catalogue: BiomeCatalogue) {
    return {
      catalogue,
      count: this.generationCount,
      seed: this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined,
      faithfulness: this.plugin.settings.faithfulness,
      strictness: this.plugin.settings.strictness,
    };
  }

  /** River brief §2: rendered names from the fixed British recipe, shown as recipe results. `label` replaces the history label (a preset run's). */
  private async runBritishPlace(state: BritishPlaceState, label?: string, problems: string[] = []) {
    const catalogue = await this.readyCatalogue();
    const biome = catalogue.find(state.land.biome);
    const own = await this.resolveSlotSources("organic", state.sources, britishRecipe(state, biome));
    const result = this.tryLand(() => generateBritishPlace(state, biome, own.slots, this.placeRunOptions(catalogue)));
    if (!result) return;
    this.currentSeed = result.seed;
    this.renderRecipeResults(result.names, "module");
    await this.recordGenerationHistory(
      result.names.length,
      label ?? withRegion(BRITISH_PLACE_NAMES_HISTORY_NAME, state.region) + landHistorySuffix(state.land, this.customBiomes) + ownNamesSuffix("organic", state.sources),
    );
    this.setStatus([...problems, ...result.notices, ...own.notices].join(" "));
  }

  private async runWorldPlace(state: WorldPlaceState, label?: string, problems: string[] = []) {
    const catalogue = await this.readyCatalogue();
    const result = generateWorldPlace(state, catalogue.find(state.land.biome), this.placeRunOptions(catalogue));
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: false, etymology: n.etymology }) as GeneratedName),
      "module",
    );
    await this.recordGenerationHistory(
      result.names.length,
      label ?? worldHistoryLabel(WORLD_PLACE_NAMES_HISTORY_NAME, state.culture, state.era) + landHistorySuffix(state.land, this.customBiomes),
    );
    this.setStatus([...problems, ...result.notices].join(" "));
  }

  private async runColonialPlace(part: ColonialPart, state: ColonialPlaceState, label?: string, problems: string[] = []) {
    const catalogue = await this.readyCatalogue();
    const found = catalogue.find(state.land.biome);
    const custom = found?.custom ? found : undefined;
    const slotPart = slotPartOf(part);
    const own = await this.resolveSlotSources(slotPart, state.sources, colonialRecipe(part, state, found, custom));
    // River brief §3: rendered names from the fixed built-in recipe, shown as recipe results.
    const result = this.tryLand(() => generateColonialPlace(part, state, found, custom, own.slots, this.placeRunOptions(catalogue)));
    if (!result) return;
    this.currentSeed = result.seed;
    this.renderRecipeResults(result.names, "module");
    const section = part === "2" ? "explorationPlaceShapes" : "empireExpansionPlaceShapes";
    await this.recordGenerationHistory(
      result.names.length,
      label ??
        colonialHistoryLabel(SECTION_LABELS[section], part, state.tradition, state.context, custom ? undefined : state.land.biome) +
          landHistorySuffix(state.land, this.customBiomes, !!custom) +
          (found?.space && state.aliens ? " · alien life" : "") +
          ownNamesSuffix(slotPart, state.sources),
    );
    // Unchanged on placeholders: these runs never showed the engine's notices.
    this.setStatus([...problems, ...(usesOwnNames(slotPart, state.sources) ? [...result.notices, ...own.notices] : [])].join(" "));
  }

  /** A place-name preset, run as its module runs; history "{module label} · {preset}". */
  private async runPlacePreset() {
    const file = this.currentPresetPath ? this.app.vault.getFileByPath(this.currentPresetPath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Preset not found. Reselect it from the pack list.");
      return;
    }
    const { nativePlace, exploration, expansion, problems } = parseModulePreset(await this.app.vault.cachedRead(file), file.basename);
    if (nativePlace) {
      const state = nativePresetState(nativePlace);
      const label = `${SECTION_LABELS.placeShapes} · ${nativePlace.packName}`;
      if ("british" in state) await this.runBritishPlace({ ...state.british, land: await this.presetLand(state.british.land, file.path) }, label, problems);
      else await this.runWorldPlace({ ...state.world, land: await this.presetLand(state.world.land, file.path) }, label, problems);
      return;
    }
    const preset = exploration ?? expansion;
    if (!preset) {
      this.setStatus(problems.join(" "));
      return;
    }
    const state = colonialPresetState(preset);
    const section = preset.colonialPart === "2" ? "explorationPlaceShapes" : "empireExpansionPlaceShapes";
    await this.runColonialPlace(preset.colonialPart, { ...state, land: await this.presetLand(state.land, file.path) }, `${SECTION_LABELS[section]} · ${preset.packName}`, problems);
  }

  /** "Open in {module}": the preset's choices, applied to its module for this session. */
  private async openPlacePresetInModule(from: string, nativePlace?: NativePlacePreset, exploration?: ExplorationPreset, expansion?: ExpansionPreset) {
    if (nativePlace) {
      const state = nativePresetState(nativePlace);
      this.worldCulture = nativePlace.placeCulture;
      if ("british" in state) {
        this.selectedRegion = state.british.region;
        this.landStates.britain = await this.presetLand(state.british.land, from);
        this.placeSlots = state.british.sources;
      } else {
        if (state.world.era) this.worldEras[state.world.culture] = state.world.era;
        const key = this.worldLandKey();
        if (key) this.landStates[key] = await this.presetLand(state.world.land, from);
      }
      this.switchSection("placeShapes");
      return;
    }
    const preset = exploration ?? expansion;
    if (!preset) return;
    const part = preset.colonialPart;
    const state = colonialPresetState(preset);
    this.selectedTradition[part] = state.tradition;
    this.selectedContext[part] = state.context;
    this.colonialAliens[part] = state.aliens;
    this.landStates[`colonial:${part}`] = await this.presetLand(state.land, from);
    this.colonialSlots[part] = state.sources;
    this.switchSection(part === "2" ? "explorationPlaceShapes" : "empireExpansionPlaceShapes");
  }

  /** Group brief §13: "{tradition} · {type or family} · {setting}", described by the sentence. */
  private openSaveGroupPreset(family: GroupFamily) {
    const state = this.groupState(family);
    const tradition = findTradition(state.tradition) ?? TRIBAL_TRADITIONS[0];
    const type = family.types.find((t) => t.key === state.type);
    const name = [tradition.label, type ? type.menu : family.label, SETTING_PHRASES[groupSetting(state.genre, state.fantastic)]].join(" · ");
    const description = groupSentenceText(groupSentence(state, family));
    new PresetSaveModal(this.app, name, description, async (presetName, text) => {
      if (!presetName) {
        new Notice("nameForge: give the preset a name.");
        return false;
      }
      const content = modulePresetContent({
        packName: presetName,
        setting: "",
        description: text,
        family: family.key,
        tradition: state.tradition,
        groupType: state.type ?? "any",
        genre: state.genre,
        fantastic: state.genre === "scifi" ? false : state.fantastic,
        form: state.form,
        front: effectiveFront(state, family),
        people: state.people,
        tone: state.tone,
        series: !!state.type && state.series,
        ...(family.key === "trade" ? { commodity: effectiveCommodity(state, family) } : {}),
        ...(effectiveScale(state) !== "any" ? { scale: effectiveScale(state) } : {}),
      });
      return this.writePreset(presetName, content, (existing) => parseModulePreset(existing, presetName).group?.family === family.key);
    }).open();
  }

  /**
   * Presets brief §8.3: writes a preset note to the names folder. A template is never replaced; a
   * preset of the same module is replaced only on yes; any other note is refused.
   */
  private async writePreset(name: string, content: string, sameModule: (existing: string) => boolean): Promise<boolean> {
    // Pack names and biome marks brief §1, §2: a real name, never "nameForge", and no other note's name.
    await this.loadCustomBiomes();
    const nameIssue = nameProblem(name);
    if (nameIssue) {
      new Notice(`nameForge: ${nameIssue}`);
      return false;
    }
    let folderPath = this.getFolderPath();
    if (!folderPath) {
      const folder = await this.promptForFolderSelection();
      if (!folder) return false;
      folderPath = folder.path;
    }
    const path = normalizePath(`${folderPath}/${sanitizePackNameForFilename(name)}.md`);
    try {
      const existing = this.app.vault.getFileByPath(path);
      if (existing instanceof TFile) {
        if (await this.isTemplateFile(existing)) {
          new Notice("nameForge: a template already has that name. Choose another name.");
          return false;
        }
        if (!sameModule(await this.app.vault.read(existing))) {
          new Notice("nameForge: a file with that name already exists.");
          return false;
        }
        // The preset being replaced may keep its own name.
        if (nameClash(name, this.folderNotes, path)) {
          new Notice(`nameForge: ${clashMessage(name)}`);
          return false;
        }
        if (!(await confirmReplace(this.app, `Replace preset “${name}”?`))) return false;
        await this.app.vault.modify(existing, content);
      } else {
        if (nameClash(name, this.folderNotes)) {
          new Notice(`nameForge: ${clashMessage(name)}`);
          return false;
        }
        await this.app.vault.create(path, content);
      }
    } catch {
      new Notice(`nameForge: couldn't save the preset to ${path}.`);
      return false;
    }
    new Notice(`nameForge: preset “${name}” saved.`);
    await this.refreshPackDropdown({ preserveSelection: true });
    return true;
  }

  /** Group brief §2: a group-name module's choices (session only), per family. */
  private groupState(family: GroupFamily): GroupSentenceState {
    return (this.groupStates[family.key] ??= { ...DEFAULT_GROUP_STATE });
  }

  /** Group brief §2: the module's sentence, rendered as tribes and kin groups' is. */
  private renderGroupSentence(row: HTMLElement, family: GroupFamily) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const state = this.groupState(family);
    for (const segment of groupSentence(state, family)) {
      if (typeof segment === "string" || segment.fixed) {
        sentence.appendText(typeof segment === "string" ? segment : segment.text);
        continue;
      }
      this.sentenceLink(sentence, segment.text, segment.title, () => segment.choices, segment.current, (id) => {
        this.groupStates[family.key] = chooseGroup(this.groupState(family), segment.field, id, family);
      });
    }
  }

  /** Group brief §14: names only, no details; history "{module} · {setting} · {tradition}". */
  private async runGroupNames(family: GroupFamily, state = this.groupState(family), label?: string, problems: string[] = []) {
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const guards = await this.loadGroupSafeguards();
    let result;
    try {
      result = generateGroupNames({
      catalogue: await this.readyCatalogue(),
        family: family.key,
        tradition: state.tradition,
        culture: state.culture,
        type: state.type,
        genre: state.genre,
        fantastic: state.fantastic,
        form: state.form,
        front: effectiveFront(state, family),
        people: state.people,
        // Tone brief §4: series needs a type; the sentence hides it otherwise.
        tone: state.tone,
        series: !!state.type && state.series,
        commodity: effectiveCommodity(state, family),
        scale: effectiveScale(state),
        count: this.generationCount,
        seed: seedOverride,
        safeguards: guards.safeguards,
      });
    } catch (error) {
      this.setStatus(error instanceof Error ? error.message : "Couldn't generate names.");
      return;
    }
    this.currentSeed = result.seed;
    this.renderRecipeResults(
      result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }) as GeneratedName),
      "none",
    );
    await this.recordGenerationHistory(result.names.length, label ?? groupHistoryLabel(family, state.genre, state.fantastic, state.tradition, state.tone, !!state.type && state.series, effectiveScale(state)));
    this.setStatus([...problems, ...result.notices, ...guards.notices].join(" "));
  }

  /** Group brief §12.6: every group safeguard pack in the names folder, merged with the built-in lists. */
  private async loadGroupSafeguards(): Promise<{ safeguards?: GroupSafeguards; notices: string[] }> {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    const packs = [];
    for (const child of folder?.children ?? []) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      const content = await this.app.vault.cachedRead(child);
      if (isGroupSafeguardPackContent(content)) packs.push(parseSafeguardPack(content));
    }
    if (packs.length === 0) return { notices: [] };
    const g = GROUP_DATA.safeguards;
    const { notices, block, flag, flagBlocks } = mergeSafeguards({ blockList: g.block, flagList: g.flag, flagListBlocks: g.flagListBlocks }, packs);
    return { safeguards: { block, flag, flagListBlocks: flagBlocks }, notices };
  }

  /** Land brief §10: every tribal safeguard pack in the names folder, merged with the built-in lists. */
  private async loadSafeguards(): Promise<{ safeguards?: Safeguards; notices: string[] }> {
    const folder = this.app.vault.getFolderByPath(normalizePath(this.getFolderPath() || DEFAULT_NAMES_FOLDER));
    const packs = [];
    for (const child of folder?.children ?? []) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      const content = await this.app.vault.cachedRead(child);
      if (isSafeguardPackContent(content)) packs.push(parseSafeguardPack(content));
    }
    if (packs.length === 0) return { notices: [] };
    const { notices, ...safeguards } = mergeSafeguards(TRIBAL_DATA.safeguards, packs);
    return { safeguards, notices };
  }

  /**
   * Tribal names' sentence, read like the place name wizard's: "‹Polynesian›-themed ‹kin groups› in
   * ‹their original› environment using ‹plain› names ‹given to or used by them›, ‹no insults›". Each
   * underlined phrase opens a menu, so the sentence holds every option.
   */
  private renderTribalSentence(row: HTMLElement) {
    const sentence = row.createDiv({ cls: "nameforge-modal__tribal-sentence" });
    const segments = (custom: Biome[]) => tribalSentence(this.tribalState(), this.tribalLimits(custom));
    for (const segment of segments(this.customBiomes)) {
      if (typeof segment === "string") {
        sentence.appendText(segment);
        continue;
      }
      this.sentenceLink(
        sentence,
        segment.text,
        segment.title,
        // The menu reads the biome packs afresh when it opens.
        async () => {
          const found = segments(await this.loadCustomBiomes()).find((s) => typeof s !== "string" && s.field === segment.field);
          return typeof found === "object" ? found.choices : segment.choices;
        },
        segment.current,
        (id) => {
          this.setTribalState(chooseTribal(this.tribalState(), segment.field, id, (x) => this.catalogue().find(x)));
          if (segment.field === "hostile" && id === "hostile") new Notice("Hostile names are on: some results will be insults one people used for another.");
        },
      );
    }
  }

  /** Tribal names' choices and land as one sentence state. */
  private tribalState(): TribalSentenceState {
    const t = this.tribal;
    const land = this.land("tribal");
    return { tradition: t.tradition, groupType: t.groupType, biome: land.biome, terrain: land.terrain, register: t.register, perspective: t.perspective, hostile: t.hostile };
  }

  private setTribalState(state: TribalSentenceState) {
    this.tribal = { tradition: state.tradition, groupType: state.groupType, register: state.register as TribalRegister, perspective: state.perspective, hostile: !!state.hostile };
    this.landStates.tribal = { biome: state.biome, terrain: state.terrain };
  }

  /** The tribal module's sentence limits: every biome, insults offered. */
  private tribalLimits(custom: Biome[]): TribalSentenceLimits {
    return {
      biomes: this.catalogue().all,
      findBiome: (id) => this.catalogue().find(id),
      hostile: true,
    };
  }

  /** The river options button: river names, and place names' British river names. */
  private refreshRiverOptions() {
    this.riverOptionsButton?.toggle(this.activeSection === "riverNames" || (this.activeSection === "placeShapes" && this.placeIsRivers()));
  }

  /** Land brief §8.1: river names' options menu. */
  private openRiverOptions(evt: MouseEvent) {
    const r = this.riverPeoples;
    const menu = new Menu();
    menu.addItem((item) => item.setTitle("Peoples from tribes and kin groups").setChecked(r.mode === "tribal").onClick(() => (r.mode = "tribal")));
    menu.addItem((item) => item.setTitle("Peoples as placeholders").setChecked(r.mode === "placeholder").onClick(() => (r.mode = "placeholder")));
    if (this.activeSection === "riverNames" && this.riverSetting !== "british") {
      menu.addSeparator();
      menu.addItem((item) => item.setTitle("Tradition").setDisabled(true));
      for (const t of TRIBAL_TRADITIONS) {
        menu.addItem((item) => item.setTitle(t.label).setChecked(r.tradition === t.key).onClick(() => (r.tradition = t.key)));
      }
    }
    menu.showAtMouseEvent(evt);
  }

  /** Name ageing's rows inside the generate pill: the original name box with the three age buttons
   * (one row in the modal, two in the panel), then a 1–5 quantity row built like the other modules'. */
  private buildAgeingControls(pill: HTMLElement) {
    const controls = (this.ageingControlsEl = pill.createDiv({ cls: "nameforge-modal__ageing-top-row" }));
    this.ageingSourceInput = controls.createEl("input", {
      cls: "nameforge-modal__ageing-source",
      attr: { type: "text", placeholder: "Original name", "aria-label": "Original name", spellcheck: "false" },
    });

    // Three depths only: 1, 3 and 5 eras.
    const depthRow = controls.createDiv({ cls: "nameforge-modal__ageing-depth" });
    const depthOptions: [number, string][] = [
      [1, "lightly aged"],
      [3, "well aged"],
      [5, "deeply aged"],
    ];
    const depthButtons = depthOptions.map(([d, label]) => {
      const button = depthRow.createEl("button", {
        cls: "nameforge-modal__toggle-button",
        text: label,
        attr: { type: "button", title: `${d} era${d === 1 ? "" : "s"}` },
      });
      button.addEventListener("click", () => {
        this.ageingDepth = d;
        sync();
      });
      return button;
    });

    const countRow = (this.ageingQuantityEl = pill.createDiv({
      cls: "nameforge-modal__toggle-panel nameforge-modal__quantity-toggle nameforge-modal__quantity-toggle--ageing",
    }));
    const countButtons = AGEING.count.options.map((c) => {
      const button = countRow.createEl("button", {
        cls: "nameforge-modal__toggle-button",
        text: String(c),
        attr: { type: "button", title: `${c} candidate${c === 1 ? "" : "s"}` },
      });
      button.addEventListener("click", () => {
        this.ageingCount = c;
        sync();
      });
      return button;
    });

    const sync = () => {
      depthButtons.forEach((b, i) => {
        const on = depthOptions[i][0] === this.ageingDepth;
        b.toggleClass("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      countButtons.forEach((b, i) => {
        const on = AGEING.count.options[i] === this.ageingCount;
        b.toggleClass("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
    };
    sync();
    controls.hide();
    countRow.hide();
  }

  /** Lists the folder's packs for the target dropdown, marking ineligible ones with a reason. */
  private async enterAgeingSection() {
    const index = await this.scanFolderPacks();
    this.ageingPacks = index
      .filter((entry) => !entry.parsed.template)
      .map((entry) => {
        const label = entry.parsed.packName || entry.path.split("/").pop()?.replace(/\.md$/i, "") || entry.path;
        return { path: entry.path, label, reason: this.targetPackReason(entry, index) };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
    if (this.ageingTargetPath && !this.ageingPacks.some((p) => p.path === this.ageingTargetPath && !p.reason)) {
      this.ageingTargetPath = undefined;
    }
    this.updateRegionLabel();
    this.renderContextRow();
  }

  /** Why a pack can't be an ageing target or a takeover pack (ageing §1), or undefined if it can. */
  private targetPackReason(entry: MixPackIndexEntry, index: MixPackIndexEntry[]): string | undefined {
    if (entry.templateError) return entry.templateError.replace(/\.$/, "");
    if (isCompoundPack(entry.parsed)) return "compound packs hold name parts, not whole names";
    const names = this.ageingTargetNames(entry, index);
    if (typeof names === "string") return names;
    if (new Set(names.names.map((n) => n.toLowerCase())).size < AGEING.minTargetNames) {
      return `fewer than ${AGEING.minTargetNames} names`;
    }
    return undefined;
  }

  /**
   * The names a target pack contributes, built as the Generate view builds that pack: the pack's
   * names for Breakdown, List and Place; the weighted blend for Mix. Returns a reason on failure.
   */
  private ageingTargetNames(
    entry: MixPackIndexEntry,
    index: MixPackIndexEntry[],
  ): { names: string[]; corpus: string[]; endings: string[] } | string {
    const { parsed } = entry;
    if (parsed.packType === "mixPack") {
      const resolved = resolveMixSources(normalizePath(entry.path), parsed, index);
      if (resolved.error) return resolved.error;
      const distinct = [...new Set(resolved.sources.flatMap((source) => source.names))];
      return { names: distinct, corpus: buildWeightedCorpus(resolved.sources), endings: [] };
    }
    const names = extractNamesFromMarkdown(parsed.names.join("\n"));
    const endings =
      parsed.packType === "placePack" && (parsed.placeGenerator ?? "breakdown") === "breakdown" ? PlaceNameModel.build(names, placeBuildOptions(parsed)).endings.map((e) => e.suffix).filter((x) => x) : [];
    return { names, corpus: names, endings };
  }

  private async runAgeing() {
    const source = this.ageingSourceInput?.value.trim() ?? "";
    const problem = validateSource(source);
    if (problem) {
      new Notice(`nameForge: ${problem}`);
      return;
    }
    if (!this.ageingTargetPath) {
      new Notice("nameForge: choose a target pack to age the name towards.");
      return;
    }
    const index = await this.scanFolderPacks();
    const entry = index.find((e) => e.path === this.ageingTargetPath);
    const target = entry ? this.ageingTargetNames(entry, index) : "the target pack was not found";
    if (typeof target === "string") {
      new Notice(`nameForge: ${target}.`);
      return;
    }
    if (new Set(target.names.map((n) => n.toLowerCase())).size < AGEING.minTargetNames) {
      new Notice(`nameForge: the target pack needs at least ${AGEING.minTargetNames} names.`);
      return;
    }

    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    const seed = resolveSeed(seedOverride);
    const faithfulness = this.plugin.settings.faithfulness ?? 2;
    // Let the loading dots paint before the search starts.
    renderLoading(this.resultsEl, "Ageing…");
    await waitForPaint();
    const result = ageName({
      source,
      targetNames: target.corpus,
      extraEndings: target.endings,
      buildScorer: (names) => {
        const model = MarkovModel.build(names);
        return (word) => model.scoreWord(word, faithfulness);
      },
      depth: this.ageingDepth,
      count: this.ageingCount,
      rng: mulberry32(seed),
    });

    this.currentSeed = seed;
    this.renderAgeingResults(result.candidates);
    const packLabel = this.ageingPacks.find((p) => p.path === this.ageingTargetPath)?.label ?? "target pack";
    await this.recordAgeingHistory(`${source} → ${packLabel} (depth ${this.ageingDepth}, count ${this.ageingCount})`);
    this.setStatus(result.notice ?? "");
  }

  private async recordAgeingHistory(label: string) {
    if (this.currentSeed === null) return;
    const entry: AgeingHistoryEntry = { timestamp: formatHistoryTimestamp(new Date()), seed: this.currentSeed, label };
    this.plugin.settings.ageingHistory = [entry, ...(this.plugin.settings.ageingHistory ?? [])].slice(0, MAX_HISTORY_ENTRIES);
    await this.plugin.saveSettings();
  }

  /** Ageing results: final name with its trail beneath, selectable and insertable like Generate's. */
  private renderAgeingResults(candidates: AgeingCandidate[]) {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const list = this.resultsEl.createEl("ul", { cls: "nameforge-modal__results-list nameforge-modal__ageing-results" });
    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });
    this.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));

    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const formatSelect = buttonsGroup.createEl("select", {
      cls: "dropdown nameforge-modal__ageing-format",
      attr: { "aria-label": "Insert as", title: "Insert as" },
    });
    for (const f of AGEING_INSERT_FORMATS) {
      const option = formatSelect.createEl("option", { text: f.label, value: f.id });
      option.selected = f.id === this.ageingFormat;
    }
    formatSelect.addEventListener("change", () => {
      this.ageingFormat = formatSelect.value as AgeingInsertFormat;
    });
    const button = (icon: string, title: string) => {
      const b = buttonsGroup.createEl("button", {
        cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
        attr: { type: "button", title },
      });
      setIcon(b, icon);
      return b;
    };
    const insertButton = button(ICON_TEXT_INSERT, "Insert");
    const checklistButton = button(ICON_CHECKLIST_INSERT, "Insert checklist");
    const bulletButton = button(ICON_BULLET_INSERT, "Insert bullet list");

    const selectedTrails = (): string[][] =>
      Array.from(list.querySelectorAll("li.is-selected")).map((el) => candidates[Number((el as HTMLElement).dataset.index)].trail);
    const update = () => {
      const n = selectedTrails().length;
      insertButton.disabled = n !== 1;
      checklistButton.disabled = n === 0;
      bulletButton.disabled = n === 0;
    };
    this.clearResultsSelection = () => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      update();
    };

    candidates.forEach((c, i) => {
      const item = list.createEl("li", { attr: { "data-index": String(i) } });
      item.createDiv({ cls: "nameforge-modal__ageing-name", text: c.name });
      item.createDiv({ cls: "nameforge-modal__ageing-trail", text: c.trail.join(TRAIL_SEPARATOR) });
      item.addEventListener("click", () => {
        item.classList.toggle("is-selected");
        update();
      });
    });
    if (candidates.length === 0) list.createEl("li", { cls: "nameforge-modal__placeholder", text: "No candidates survived." });

    const formatted = () => selectedTrails().map((t) => formatAgedName(t, this.ageingFormat));
    insertButton.addEventListener("click", () => {
      const [text] = formatted();
      if (text) this.insertPlainText(text);
    });
    checklistButton.addEventListener("click", () => {
      const lines = formatted();
      if (lines.length > 0) this.insertNamesAsList(lines, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const lines = formatted();
      if (lines.length > 0) this.insertNamesAsList(lines, "bullet");
    });

    if (this.panelMode) {
      const history = this.resultsEl.createEl("button", { cls: "nameforge-modal__panel-action", attr: { type: "button" } });
      setIcon(history.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_PREVIOUS_GENERATIONS);
      history.createSpan({ cls: "nameforge-modal__panel-action-label", text: "ageing history" });
      history.addEventListener("click", () => new AgeingHistoryModal(this.app, this).open());
    }
    update();
  }

  private unmount() {
    activeDocument.removeEventListener("click", this.handlePackDropdownOutsideClick);
    this.closePackDropdown();
    this.rootEl?.empty();
    this.rootEl = null;
    this.resultsEl = null;
    this.statusEl = null;
    this.packDropdownEl = null;
    this.packDropdownTrigger = null;
    this.packDropdownIconEl = null;
    this.packDropdownLabelEl = null;
    this.packDropdownMenuEl = null;
    this.sectionTriggerEl = null;
    this.sectionMenuEl = null;
    this.isSectionMenuOpen = false;
    this.sectionStubEl = null;
    this.sectionStubLabelEl = null;
    this.regionDropdownEl = null;
    this.regionTriggerEl = null;
    this.regionLabelEl = null;
    this.regionMenuEl = null;
    this.isRegionMenuOpen = false;
    this.quantityButtons = [];
    this.createPacksButton = null;
    this.sectionSentenceEl = null;
    this.openPresetButton = null;
    this.savePresetButton = null;
    this.guideButton = null;
    this.riverOptionsButton = null;
    this.contextRowEl = null;
    this.secondBoxRowEl = null;
    this.secondBoxDropdownEl = null;
    this.secondBoxTriggerEl = null;
    this.secondBoxLabelEl = null;
    this.isSecondBoxMenuOpen = false;
    this.setSecondBoxMenuOpen = () => {};
    this.secondBoxObserver?.disconnect();
    this.secondBoxObserver = null;
    this.quantityToggleEl = null;
    this.generatePillEl = null;
    this.generateButtonEl = null;
    this.ageingControlsEl = null;
    this.ageingQuantityEl = null;
    this.ageingSourceInput = null;
    this.seedInputEl = null;
    this.seedLockButton = null;
    this.sectionViews.clear();
  }

  /** Parks the active module's results, seed and status, then shows `section`'s (empty the first time). */
  private swapSectionView(section: NameForgeSection) {
    if (!this.rootEl || !this.resultsEl || section === this.activeSection) return;
    this.sectionViews.set(this.activeSection, {
      resultsEl: this.resultsEl,
      currentSeed: this.currentSeed,
      seedLocked: this.seedLocked,
      seedInputEl: this.seedInputEl,
      seedLockButton: this.seedLockButton,
      status: this.statusEl?.textContent ?? "",
    });
    this.resultsEl.hide();
    const view = this.sectionViews.get(section);
    if (view) {
      this.resultsEl = view.resultsEl;
      this.currentSeed = view.currentSeed;
      this.seedLocked = view.seedLocked;
      this.seedInputEl = view.seedInputEl;
      this.seedLockButton = view.seedLockButton;
      this.resultsEl.show();
      this.setStatus(view.status);
      return;
    }
    const resultsEl = createDiv({ cls: "nameforge-modal__results" });
    this.rootEl.insertBefore(resultsEl, this.statusEl);
    this.resultsEl = resultsEl;
    this.currentSeed = null;
    this.seedLocked = false;
    this.seedInputEl = null;
    this.seedLockButton = null;
    this.setStatus("");
    this.renderResults([]);
  }

  /** Close the Modal after insert; no-op in Forge panel mode (stay mounted). */
  private dismissAfterInsert() {
    if (!this.panelMode) {
      this.close();
    }
  }

  private handlePackDropdownOutsideClick = (evt: MouseEvent) => {
    if (this.isSecondBoxMenuOpen && this.secondBoxDropdownEl && !this.secondBoxDropdownEl.contains(evt.target as Node)) {
      this.setSecondBoxMenuOpen(false);
    }
    if (this.isRegionMenuOpen && this.regionDropdownEl && !this.regionDropdownEl.contains(evt.target as Node)) {
      this.setRegionMenuOpen(false);
    }
    if (this.isPackDropdownOpen && this.packDropdownEl && !this.packDropdownEl.contains(evt.target as Node)) {
      this.closePackDropdown();
    }
  };

  private async togglePackDropdown() {
    if (this.isPackDropdownOpen) {
      this.closePackDropdown();
    } else {
      await this.refreshPackDropdown({ preserveSelection: true });
      this.openPackDropdown();
    }
  }

  private openPackDropdown() {
    this.isPackDropdownOpen = true;
    this.packDropdownMenuEl?.show();
    this.packDropdownTrigger?.setAttribute("aria-expanded", "true");
  }

  private closePackDropdown() {
    this.isPackDropdownOpen = false;
    this.packDropdownMenuEl?.hide();
    this.packDropdownTrigger?.setAttribute("aria-expanded", "false");
  }

  private updatePackDropdownTrigger(packPath: string, packType: NamePackType, subGenerator?: CompoundGenerator) {
    this.packTrigger = { path: packPath, type: packType, sub: subGenerator };
    this.renderPackTrigger();
  }

  /** The pack box label: the session hint while it is showing, otherwise the loaded pack. */
  private renderPackTrigger() {
    this.packDropdownIconEl?.toggle(!this.showSessionHint);
    if (this.showSessionHint) {
      if (this.packDropdownLabelEl) this.packDropdownLabelEl.textContent = SESSION_HINT;
      return;
    }
    const pack = this.packTrigger;
    if (!pack) return;
    if (this.packDropdownIconEl) setIcon(this.packDropdownIconEl, packTypeIconId(pack.type, pack.sub));
    if (this.packDropdownLabelEl) {
      this.packDropdownLabelEl.textContent = pack.path.split("/").pop()?.replace(/\.md$/i, "") || pack.path;
    }
  }

  private clearSessionHint() {
    if (!this.showSessionHint) return;
    this.showSessionHint = false;
    this.renderPackTrigger();
  }

  private renderPackDropdownMenu(packs: { path: string; packType: NamePackType; compoundGenerator?: CompoundGenerator }[], examples = false) {
    if (!this.packDropdownMenuEl) {
      return;
    }

    this.packDropdownMenuEl.empty();
    if (examples) {
      this.packDropdownMenuEl.createDiv({
        cls: "nameforge-modal__pack-dropdown-examples-note",
        text: "These are built-in example packs. They're removed from this list once you create your own packs. Each example pack is also available as a template on the Create Pack page.",
      });
    }

    if (packs.length === 0) {
      this.packDropdownMenuEl.createDiv({
        cls: "nameforge-modal__pack-dropdown-empty",
        text: "No packs found",
      });
      return;
    }

    packs.forEach(({ path, packType, compoundGenerator }) => {
      const label = path.split("/").pop()?.replace(/\.md$/i, "") || path;
      const item = this.packDropdownMenuEl!.createEl("button", {
        cls: "nameforge-modal__pack-dropdown-item",
        attr: { type: "button" },
      });
      setIcon(
        item.createSpan({ cls: "nameforge-modal__pack-dropdown-icon" }),
        packTypeIconId(packType, packSubGenerator(packType, compoundGenerator))
      );
      item.createSpan({ cls: "nameforge-modal__pack-dropdown-label", text: label });
      item.addEventListener("click", () => {
        this.closePackDropdown();
        this.clearSessionHint();
        void this.loadPack(path);
      });
    });
  }

  private createIconButton(container: HTMLElement, iconId: string, title: string): HTMLButtonElement {
    const button = container.createEl("button", {
      cls: "nameforge-modal__icon-button",
      attr: { title },
    });
    setIcon(button, iconId);
    return button;
  }

  private updateQuantityButtons() {
    this.quantityButtons.forEach((button) => {
      const isActive = Number(button.textContent) === this.generationCount;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  public getFolderPath(): string {
    return resolveNamesFolderPath(this.plugin.settings.folderPath, this.plugin.settings.namesFilePath);
  }

  private getResolvedFilePath(): string | null {
    const configured = this.plugin.settings.namesFilePath?.trim();
    if (configured?.toLowerCase().endsWith(".md")) {
      return configured;
    }

    const folderPath = this.getFolderPath();
    if (!folderPath) {
      return null;
    }

    return `${folderPath.replace(/\/$/, "")}/names.md`;
  }

  public async promptForFolderSelection(): Promise<TFolder | null> {
    return new Promise((resolve) => {
      let settled = false;
      const modal = new EnterFolderPathModal(this.app, this.getFolderPath(), (folder) => {
        settled = true;
        resolve(folder);
      });
      const originalClose = modal.close.bind(modal);
      modal.close = () => {
        originalClose();
        if (!settled) {
          resolve(null);
        }
      };
      modal.open();
    });
  }

  public async saveToConfiguredFile(namesText: string, templateOf?: string, placeGenerator?: PlaceGenerator) {
    const filePath = this.getResolvedFilePath();
    if (!filePath) {
      this.setStatus("No folder set for name packs. Set one first.");
      return;
    }

    const names = extractNamesFromMarkdown(namesText);
    if (names.length === 0 && !templateOf) {
      this.setStatus("No names to save. Enter at least one name.");
      return;
    }
    // §10: List and Breakdown packs keep their ## sections; packs without headings save as before.
    const sectioned =
      this.currentPackType === "listPack" || this.currentPackType === "breakdownPack" || this.currentPackType === "placePack"
        ? parseNameSections(namesText) ?? undefined
        : undefined;

    const normalizedFilePath = normalizePath(filePath);
    const folderPath = normalizedFilePath.includes("/")
      ? normalizedFilePath.substring(0, normalizedFilePath.lastIndexOf("/"))
      : "";
    if (folderPath && !this.app.vault.getFolderByPath(folderPath)) {
      this.setStatus(`Folder not found at ${folderPath}. Select or create it first.`);
      return;
    }

    const packType = this.currentPackType;
    if (packType === "recipePack" || packType === "tribalPreset" || packType === "groupPreset" || packType === "bynamePreset" || packType === "vesselPreset" || packType === "watersPreset" || packType === "wildsPreset" || packType === "realmPreset" || packType === "routePreset" || packType === "streetPreset" || packType === "innPreset" || packType === "buildingPreset" || packType === "monumentPreset" || packType === "kitPreset" || packType === "eventPreset" || packType === "moneyPreset" || packType === "calendarPreset" || packType === "skyPreset" || packType === "thingPreset" || packType === "peoplePreset" || packType === "deityPreset" || isPlacePresetType(packType)) {
      this.setStatus("Recipes and presets are saved from their own editors.");
      return;
    }
    const packName = this.plugin.settings.packName?.trim() ?? "";
    const nameIssue = nameProblem(packName);
    if (nameIssue) {
      this.setStatus(nameIssue);
      return;
    }
    const content = createNamesFileContent(packName, names, packType, {
      templateOf,
      sectioned,
      placeGenerator,
      placeParts: packType === "placePack" ? await this.savedPlaceParts(normalizedFilePath) : undefined,
    });
    try {
      const existingFile = this.app.vault.getFileByPath(normalizedFilePath);
      if (existingFile instanceof TFile) {
        if (await this.isTemplateFile(existingFile)) {
          this.setStatus("A template already has that name. Choose another pack name.");
          return;
        }
        await this.app.vault.modify(existingFile, content);
      } else {
        await this.app.vault.create(normalizedFilePath, content);
      }
    } catch {
      this.setStatus(`Failed to save names to ${filePath}.`);
      return;
    }
    this.currentNamesText = names.join("\n");
    this.setStatus("");
    // Compound brief §2.2: small Breakdown lists save with a warning.
    // Place generators brief §4.4: breakdown place lists count; list place packs are exempt.
    if (packType === "breakdownPack" || (packType === "placePack" && (placeGenerator ?? "breakdown") === "breakdown")) {
      this.warnShortLists(shortBreakdownLists([{ body: namesText, breakdown: true }]));
    }
  }

  /** Place fixed parts brief §5: the fixed-part keys a place pack's note already has, so saving over it keeps them. */
  private async savedPlaceParts(path: string): Promise<PlacePartKeys> {
    const file = this.app.vault.getFileByPath(path);
    return file instanceof TFile ? placePartKeys(parseNamesFileContent(await this.app.vault.cachedRead(file))) : {};
  }

  /** §2.2: one notice naming every Breakdown list under the minimum. */
  private warnShortLists(short: ReturnType<typeof shortBreakdownLists>) {
    if (short.length > 0) new Notice(shortListsSaveNotice(short), 10000);
  }

  public async saveCompoundToConfiguredFile(
    parts: (string[] | CompoundPart)[],
    generator: CompoundGenerator,
    joining: "joined" | "spaced",
    templateOf?: string,
    options: { partUse?: CompoundUse[]; partGenerators?: CompoundPartGenerator[]; place?: boolean } = {},
  ) {
    const filePath = this.getResolvedFilePath();
    if (!filePath) {
      this.setStatus("No folder set for name packs. Set one first.");
      return;
    }

    if (!templateOf && parts.some((part) => (Array.isArray(part) ? part : part.names).length === 0)) {
      this.setStatus("No names to save. Enter at least one name for each part.");
      return;
    }

    const normalizedFilePath = normalizePath(filePath);
    const folderPath = normalizedFilePath.includes("/")
      ? normalizedFilePath.substring(0, normalizedFilePath.lastIndexOf("/"))
      : "";
    if (folderPath && !this.app.vault.getFolderByPath(folderPath)) {
      this.setStatus(`Folder not found at ${folderPath}. Select or create it first.`);
      return;
    }

    const packName = this.plugin.settings.packName?.trim() ?? "";
    const nameIssue = nameProblem(packName);
    if (nameIssue) {
      this.setStatus(nameIssue);
      return;
    }
    const content = createCompoundNamesFileContent(packName, parts, generator, joining, templateOf, {
      ...options,
      placeParts: options.place ? await this.savedPlaceParts(normalizedFilePath) : undefined,
    });
    try {
      const existingFile = this.app.vault.getFileByPath(normalizedFilePath);
      if (existingFile instanceof TFile) {
        if (await this.isTemplateFile(existingFile)) {
          this.setStatus("A template already has that name. Choose another pack name.");
          return;
        }
        await this.app.vault.modify(existingFile, content);
      } else {
        await this.app.vault.create(normalizedFilePath, content);
      }
    } catch {
      this.setStatus(`Failed to save names to ${filePath}.`);
      return;
    }
    this.currentCompound = parseNamesFileContent(content);
    this.setStatus("");
    this.warnShortLists(
      shortBreakdownLists(
        parts.map((part, i) => ({
          part: i + 1,
          body: serialiseCompoundPart(part),
          breakdown: partIsBreakdown(generator, options.partGenerators, i),
        })),
      ),
    );
  }

  public async saveMixToConfiguredFile(sources: MixSourceRef[], templateOf?: string) {
    const filePath = this.getResolvedFilePath();
    if (!filePath) {
      this.setStatus("No folder set for name packs. Set one first.");
      return;
    }

    if (!templateOf && sources.length < 2) {
      this.setStatus("A mix pack needs at least two source packs.");
      return;
    }

    const normalizedFilePath = normalizePath(filePath);
    const folderPath = normalizedFilePath.includes("/")
      ? normalizedFilePath.substring(0, normalizedFilePath.lastIndexOf("/"))
      : "";
    if (folderPath && !this.app.vault.getFolderByPath(folderPath)) {
      this.setStatus(`Folder not found at ${folderPath}. Select or create it first.`);
      return;
    }

    const packName = this.plugin.settings.packName?.trim() ?? "";
    const nameIssue = nameProblem(packName);
    if (nameIssue) {
      this.setStatus(nameIssue);
      return;
    }
    const content = createMixNamesFileContent(packName, sources, templateOf);
    try {
      const existingFile = this.app.vault.getFileByPath(normalizedFilePath);
      if (existingFile instanceof TFile) {
        if (await this.isTemplateFile(existingFile)) {
          this.setStatus("A template already has that name. Choose another pack name.");
          return;
        }
        await this.app.vault.modify(existingFile, content);
      } else {
        await this.app.vault.create(normalizedFilePath, content);
      }
    } catch {
      this.setStatus(`Failed to save mix pack to ${filePath}.`);
      return;
    }
    this.currentMixSources = sources;
    this.setStatus("");
  }

  private async refreshPackDropdown(options: { preserveSelection?: boolean } = {}) {
    if (!this.packDropdownMenuEl) {
      return;
    }

    const folderPath = this.getFolderPath();
    if (!folderPath) {
      await this.showExamplePacks(options);
      this.setStatus("Set a folder to store name packs before browsing them.");
      return;
    }

    let folder = this.app.vault.getFolderByPath(normalizePath(folderPath));
    if (!folder) {
      try {
        folder = await ensureVaultFolder(this.app, folderPath);
      } catch {
        folder = null;
      }
    }
    if (!folder) {
      await this.showExamplePacks(options);
      this.setStatus(`Folder not found at ${folderPath}.`);
      return;
    }

    const packs: { path: string; packType: NamePackType; compoundGenerator?: CompoundGenerator }[] = [];

    for (const child of folder.children) {
      if (!(child instanceof TFile) || child.extension !== "md") {
        continue;
      }
      try {
        const content = await this.app.vault.cachedRead(child);
        if (isRecipeContent(content)) {
          if (!parseRecipeContent(content).recipe.template) packs.push({ path: child.path, packType: "recipePack" });
          continue;
        }
        // Presets brief §7.2: a preset of an unknown module is left out.
        if (isModulePresetContent(content)) {
          const parsed = parseModulePreset(content, child.basename);
          if (parsed.preset) packs.push({ path: child.path, packType: "tribalPreset" });
          else if (parsed.group) packs.push({ path: child.path, packType: "groupPreset" });
          else if (parsed.byname) packs.push({ path: child.path, packType: "bynamePreset" });
          else if (parsed.vessel) packs.push({ path: child.path, packType: "vesselPreset" });
          else if (parsed.waters) packs.push({ path: child.path, packType: "watersPreset" });
          else if (parsed.wilds) packs.push({ path: child.path, packType: "wildsPreset" });
          else if (parsed.realm) packs.push({ path: child.path, packType: "realmPreset" });
          else if (parsed.route) packs.push({ path: child.path, packType: "routePreset" });
          else if (parsed.street) packs.push({ path: child.path, packType: "streetPreset" });
          else if (parsed.inn) packs.push({ path: child.path, packType: "innPreset" });
          else if (parsed.building) packs.push({ path: child.path, packType: "buildingPreset" });
          else if (parsed.monument) packs.push({ path: child.path, packType: "monumentPreset" });
          else if (parsed.kit) packs.push({ path: child.path, packType: "kitPreset" });
          else if (parsed.event) packs.push({ path: child.path, packType: "eventPreset" });
          else if (parsed.money) packs.push({ path: child.path, packType: "moneyPreset" });
          else if (parsed.thing) packs.push({ path: child.path, packType: "thingPreset" });
          else if (parsed.peoples) packs.push({ path: child.path, packType: "peoplePreset" });
          else if (parsed.time) packs.push({ path: child.path, packType: parsed.time.timeModule === "sky" ? "skyPreset" : "calendarPreset" });
          else if (parsed.deity) packs.push({ path: child.path, packType: "deityPreset" });
          else if (parsed.nativePlace) packs.push({ path: child.path, packType: "nativePlacePreset" });
          else if (parsed.exploration) packs.push({ path: child.path, packType: "explorationPreset" });
          else if (parsed.expansion) packs.push({ path: child.path, packType: "expansionPreset" });
          continue;
        }
        if (isValidNamePackContent(content)) {
          const parsed = parseNamesFileContent(content);
          if (parsed.template) continue; // §7: templates never appear in the generate view
          packs.push({
            path: child.path,
            packType: parsed.packType,
            compoundGenerator: parsed.compoundGenerator,
          });
        }
      } catch {
        continue;
      }
    }

    packs.sort((a, b) => a.path.localeCompare(b.path));
    if (packs.length === 0) {
      await this.showExamplePacks(options);
      return;
    }
    this.renderPackDropdownMenu(packs);

    const paths = packs.map((pack) => pack.path);
    const lastUsed = this.plugin.settings.namesFilePath;
    const defaultPack = lastUsed && paths.includes(lastUsed) ? lastUsed : paths[0];

    if (options.preserveSelection && lastUsed && paths.includes(lastUsed)) {
      const selected = packs.find((pack) => pack.path === lastUsed);
      if (selected) {
        this.updatePackDropdownTrigger(
          selected.path,
          selected.packType,
          packSubGenerator(selected.packType, selected.compoundGenerator)
        );
      }
      return;
    }

    await this.loadPack(defaultPack);
  }

  /** No packs of the user's own: the built-in example packs, with a note saying so. */
  private async showExamplePacks(options: { preserveSelection?: boolean }) {
    const examples = examplePacks().map((e) => {
      const parsed = parseNamesFileContent(e.content);
      return { path: e.path, packType: parsed.packType, compoundGenerator: parsed.compoundGenerator };
    });
    this.renderPackDropdownMenu(examples, true);
    const lastUsed = this.plugin.settings.namesFilePath;
    const selected = examples.find((e) => e.path === lastUsed) ?? examples[0];
    if (options.preserveSelection && selected.path === lastUsed) {
      this.updatePackDropdownTrigger(selected.path, selected.packType, packSubGenerator(selected.packType, selected.compoundGenerator));
      return;
    }
    await this.loadPack(selected.path);
  }

  private async loadPack(packPath: string) {
    // Example packs live in memory, not in the vault.
    const example = isExamplePackPath(packPath) ? examplePacks().find((e) => e.path === packPath) : undefined;
    const file = example ? null : this.app.vault.getFileByPath(normalizePath(packPath));
    if (!example && !(file instanceof TFile)) {
      this.setStatus(`Pack not found at ${packPath}.`);
      return;
    }

    let content: string;
    try {
      content = example ? example.content : await this.app.vault.cachedRead(file!);
    } catch {
      this.setStatus(`Failed to load pack ${packPath}.`);
      return;
    }

    if (file instanceof TFile && isRecipeContent(content)) {
      await this.loadRecipePack(file);
      return;
    }
    if (file instanceof TFile && isModulePresetContent(content)) {
      await this.loadTribalPreset(file, content);
      return;
    }
    this.currentRecipePath = undefined;
    this.currentPresetPath = undefined;
    this.openPresetButton?.hide();

    const resolved = await this.resolvePackTemplate(packPath, parseNamesFileContent(content));
    const parsed = resolved.parsed;
    this.currentTemplateError = resolved.error;
    if (parsed.packName) {
      this.plugin.settings.packName = parsed.packName;
    }

    this.currentPackType = parsed.packType;
    this.currentSectioned = parsed.sectioned;
    await this.updateSectionChoices(parsed);
    this.currentPlaceGenerator = parsed.packType === "placePack" ? parsed.placeGenerator ?? "breakdown" : undefined;
    this.currentPlaceParts = placePartKeys(parsed);
    if (isCompoundPack(parsed)) {
      this.currentCompound = parsed;
      this.currentMixSources = [];
      this.currentNamesText = "";
    } else if (parsed.packType === "mixPack") {
      this.currentMixSources = parsed.mixSources ?? [];
      this.currentCompound = undefined;
      this.currentNamesText = "";
    } else {
      this.currentNamesText = parsed.names.join("\n");
      this.currentMixSources = [];
      this.currentCompound = undefined;
    }
    this.plugin.settings.namesFilePath = packPath;
    this.plugin.settings.folderPath = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    await this.plugin.saveSettings();
    this.updatePackDropdownTrigger(
      packPath,
      parsed.packType,
      packSubGenerator(parsed.packType, parsed.compoundGenerator)
    );
    this.setStatus(resolved.error ?? "");
  }

  /**
   * §7: applies a pack's template. A missing template, a template that itself has a template, or
   * one of a different pack type stops generation with a message naming the template.
   */
  /** §7: saving never overwrites a template (e.g. a derived pack given its template's name). */
  public async isTemplateFile(file: TFile): Promise<boolean> {
    try {
      const frontmatter = (await this.app.vault.cachedRead(file)).match(/^---\s*\n([\s\S]*?)\n---/);
      return !!frontmatter && !!parseTemplateFields(frontmatter[1]).template;
    } catch {
      return false;
    }
  }

  public async resolvePackTemplate(path: string, parsed: NamesFileData): Promise<{ parsed: NamesFileData; error?: string }> {
    if (!parsed.templateOf) return { parsed };
    const file = this.app.metadataCache.getFirstLinkpathDest(parsed.templateOf, path);
    let template: NamesFileData | undefined;
    if (file instanceof TFile) {
      try {
        template = parseNamesFileContent(await this.app.vault.cachedRead(file));
      } catch {
        template = undefined;
      }
    }
    return applyTemplate(parsed, template);
  }

  /** A recipe pack (§6): no names of its own; it generates place names from shapes. */
  /** Presets brief §9: a tribal preset; its problems show in the status line, as a recipe's do. */
  private async loadTribalPreset(file: TFile, content: string) {
    const { preset, group, byname, vessel, waters, wilds, realm, route, street, inn, building, monument, kit, event, money, time, thing, peoples, deity, nativePlace, exploration, expansion, problems } = parseModulePreset(content, file.basename);
    this.currentPackType = nativePlace ? "nativePlacePreset" : exploration ? "explorationPreset" : expansion ? "expansionPreset" : wilds ? "wildsPreset" : deity ? "deityPreset" : peoples ? "peoplePreset" : thing ? "thingPreset" : time ? (time.timeModule === "sky" ? "skyPreset" : "calendarPreset") : money ? "moneyPreset" : event ? "eventPreset" : kit ? "kitPreset" : monument ? "monumentPreset" : building ? "buildingPreset" : inn ? "innPreset" : street ? "streetPreset" : route ? "routePreset" : realm ? "realmPreset" : waters ? "watersPreset" : vessel ? "vesselPreset" : byname ? "bynamePreset" : group ? "groupPreset" : "tribalPreset";
    this.currentPresetPath = file.path;
    this.currentRecipePath = undefined;
    this.currentNamesText = "";
    this.currentSectioned = undefined;
    this.currentTemplateError = undefined;
    this.sectionChoices = [];
    this.sectionSentenceEl?.hide();
    this.retiredPresetText = undefined;
    this.syncPillSpacing();
    // Place modules split brief §9.3: a preset of a retired module runs as saved; its sentence is plain text, with no "Open in".
    const retired = nativePlace ?? exploration ?? expansion;
    this.openPresetButton?.toggle(this.activeSection === "markov" && !retired);
    if (retired) this.renderRetiredPresetNote(retired.description);
    const module = nativePlace ? SECTION_LABELS.placeShapes : exploration ? SECTION_LABELS.explorationPlaceShapes : expansion ? SECTION_LABELS.empireExpansionPlaceShapes : wilds ? SECTION_LABELS[wilds.wildsModule] : deity ? SECTION_LABELS[deityPresetModule(deity.deityKind)] : peoples ? SECTION_LABELS.peoplesTongues : thing ? THINGS_DATA.modules.find((m) => m.key === thing.thingModule)?.label : time ? SECTION_LABELS[time.timeModule === "sky" ? "skyNames" : "calendarNames"] : money ? SECTION_LABELS.moneyNames : event ? SECTION_LABELS.eventNames : kit ? SECTION_LABELS.settlementKit : monument ? SECTION_LABELS.monumentNames : building ? SECTION_LABELS.buildingNames : inn ? SECTION_LABELS.innNames : street ? SECTION_LABELS.streetNames : route ? SECTION_LABELS.routeNames : realm ? SECTION_LABELS.realms : waters ? SECTION_LABELS[waters.watersModule] : vessel ? SECTION_LABELS[vessel.vesselModule] : byname ? SECTION_LABELS[byname.bynameModule] : group ? findFamily(group.family)?.label : SECTION_LABELS.tribalNames;
    this.openPresetButton?.setAttribute("title", `Open in ${module ?? SECTION_LABELS.tribalNames}`);
    this.plugin.settings.packName = nativePlace?.packName ?? exploration?.packName ?? expansion?.packName ?? wilds?.packName ?? preset?.packName ?? group?.packName ?? byname?.packName ?? vessel?.packName ?? waters?.packName ?? realm?.packName ?? route?.packName ?? street?.packName ?? inn?.packName ?? building?.packName ?? monument?.packName ?? kit?.packName ?? event?.packName ?? money?.packName ?? time?.packName ?? thing?.packName ?? peoples?.packName ?? deity?.packName ?? file.basename;
    this.plugin.settings.namesFilePath = file.path;
    this.plugin.settings.folderPath = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    await this.plugin.saveSettings();
    this.updatePackDropdownTrigger(file.path, this.currentPackType);
    this.setStatus(problems.join(" "));
  }

  /** Place modules split brief §9.3: the retired module's saved sentence, as plain text under a heading, with no links. */
  private renderRetiredPresetNote(sentence: string) {
    const el = this.sectionSentenceEl;
    if (!el) return;
    this.retiredPresetText = sentence || RETIRED_PRESET_HEADING;
    el.empty();
    el.createDiv({ cls: "nameforge-modal__retired-heading", text: RETIRED_PRESET_HEADING });
    if (sentence) el.createDiv({ cls: "nameforge-modal__retired-sentence", text: sentence });
    el.toggle(this.activeSection === "markov");
    this.syncPillSpacing();
  }

  private async loadRecipePack(file: TFile) {
    this.retiredPresetText = undefined;
    this.currentPackType = "recipePack";
    this.currentRecipePath = file.path;
    this.currentPresetPath = undefined;
    this.openPresetButton?.hide();
    this.recipeEtymology = undefined;
    this.currentNamesText = "";
    this.currentSectioned = undefined;
    this.currentTemplateError = undefined;
    this.sectionChoices = [];
    this.sectionSentenceEl?.hide();
    this.syncPillSpacing();
    this.plugin.settings.packName = file.basename;
    this.plugin.settings.namesFilePath = file.path;
    this.plugin.settings.folderPath = this.getFolderPath() || DEFAULT_NAMES_FOLDER;
    await this.plugin.saveSettings();
    this.updatePackDropdownTrigger(file.path, "recipePack");
    await this.loadCustomBiomes();
    const { problems, recipe } = parseRecipeContent(await this.app.vault.cachedRead(file), this.catalogue());
    // Urban brief §8: a settlement names preset opens in settlement names, not the markov generator's recipe editor.
    this.settlementPreset = recipe.shape?.settlement ? recipe.shape : undefined;
    this.settlementPresetSlots = this.settlementPreset ? recipe.slots : undefined;
    this.openPresetButton?.toggle(this.activeSection === "markov" && !!this.settlementPreset);
    if (this.settlementPreset) this.openPresetButton?.setAttribute("title", `Open in ${SECTION_LABELS.settlementNames}`);
    this.setStatus(problems.join(" "));
  }

  private async runRecipe() {
    const file = this.currentRecipePath ? this.app.vault.getFileByPath(this.currentRecipePath) : null;
    if (!(file instanceof TFile)) {
      this.setStatus("Recipe not found. Reselect it from the pack list.");
      return;
    }
    const host = new RecipeHost(this.app, this.plugin.settings, await this.scanFolderPacks(), {
      targetReason: (entry, index) => this.targetPackReason(entry, index),
      targetNames: (entry, index) => this.ageingTargetNames(entry, index),
    }, await this.readyCatalogue());
    const loaded = await host.loadRecipe(file);
    if (loaded.error) {
      this.setStatus(loaded.error);
      return;
    }
    const slots = await host.resolveSlots(loaded.recipe, file.path);
    // Land brief §4.1: a linked biome pack, resolved here so the engine never reads the vault.
    let biome: Biome | undefined;
    const link = loaded.recipe.shape.biome;
    if (link?.startsWith("[[")) {
      const name = link.slice(2, -2);
      const packs = await this.loadCustomBiomes();
      const target = this.app.metadataCache.getFirstLinkpathDest(name, file.path);
      const found = packs.find((b) => b.custom?.path === target?.path || b.label === name);
      biome = found ? await host.withPackDraws(found, file.path) : undefined;
    }
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
    // A takeover pack makes each adapted native name take a fraction of a second: show the dots
    // (no text) and yield between names so they keep moving (recipe takeover §A6).
    renderLoading(this.resultsEl);
    await waitForPaint();
    let result: NameGenerateResult;
    try {
      const adapt = host.resolveTakeover(loaded.recipe, file.path);
      const catalogue = await this.readyCatalogue();
      const steps = generatePlaceNamesSteps({ recipe: loaded.recipe, slots, count: this.generationCount, seed: seedOverride, adapt, biome, catalogue });
      for (;;) {
        const next = steps.next();
        if (next.done) {
          result = next.value;
          break;
        }
        await waitForTask();
      }
    } catch (error) {
      this.renderResults([]);
      this.setStatus(error instanceof Error ? error.message : "Couldn't generate names from this recipe.");
      return;
    }
    if (this.recipeEtymology === undefined) this.recipeEtymology = loaded.recipe.render.etymology;
    this.currentSeed = result.seed;
    this.renderRecipeResults(result.names);
    await this.recordGenerationHistory(result.names.length);
    this.setStatus([...loaded.problems, ...result.notices, ...host.getNotices()].join(" "));
  }

  /** Recipe results: placeholders muted, etymology beneath each name when the toggle is on. */
  /**
   * Recipe-style results: placeholders muted, etymology beneath each name when its toggle is on.
   * `etymology` picks whose toggle: recipe packs, the place-name modules (off by default), or none
   * (river names: no etymology button at all).
   */
  private renderRecipeResults(names: GeneratedName[], etymology: "recipe" | "module" | "none" = "recipe") {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const shown = () => (etymology === "module" ? this.moduleEtymology : etymology === "recipe" ? !!this.recipeEtymology : false);
    const list = this.resultsEl.createEl("ul", { cls: "nameforge-modal__results-list nameforge-modal__recipe-results" });
    list.toggleClass("is-etymology-hidden", !shown());
    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });
    this.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));
    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const button = (icon: string, title: string) => {
      const b = buttonsGroup.createEl("button", { cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg", attr: { type: "button", title } });
      setIcon(b, icon);
      return b;
    };
    if (etymology !== "none") {
      const etymologyButton = button(ICON_LIST_TREE, "Etymology");
      const updateEtymology = () => {
        etymologyButton.toggleClass("is-active", shown());
        etymologyButton.setAttribute("aria-pressed", String(shown()));
        list.toggleClass("is-etymology-hidden", !shown());
      };
      etymologyButton.addEventListener("click", () => {
        if (etymology === "module") this.moduleEtymology = !this.moduleEtymology;
        else this.recipeEtymology = !this.recipeEtymology;
        updateEtymology();
      });
      updateEtymology();
    }
    const insertButton = button(ICON_TEXT_INSERT, "Insert");
    const checklistButton = button(ICON_CHECKLIST_INSERT, "Insert checklist");
    const bulletButton = button(ICON_BULLET_INSERT, "Insert bullet list");

    const selected = (): string[] =>
      Array.from(list.querySelectorAll("li.is-selected")).map((el) => names[Number((el as HTMLElement).dataset.index)].text);
    const update = () => {
      const n = selected().length;
      insertButton.disabled = n !== 1;
      checklistButton.disabled = n === 0;
      bulletButton.disabled = n === 0;
    };
    this.clearResultsSelection = () => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      update();
    };
    names.forEach((n, i) => {
      const item = list.createEl("li", { attr: { "data-index": String(i) } });
      const nameEl = item.createDiv({ cls: "nameforge-modal__recipe-name" });
      // Placeholders are shown muted (§8).
      for (const part of n.text.split(/(\[[^\]]+\])/)) {
        if (!part) continue;
        if (part.startsWith("[")) nameEl.createSpan({ cls: "nameforge-modal__placeholder-part", text: part });
        else nameEl.appendText(part);
      }
      if (etymology !== "none") item.createDiv({ cls: "nameforge-modal__recipe-etymology", text: n.etymology });
      item.addEventListener("click", () => {
        item.classList.toggle("is-selected");
        update();
      });
    });
    if (names.length === 0) list.createEl("li", { cls: "nameforge-modal__placeholder", text: "No names generated." });
    insertButton.addEventListener("click", () => {
      const [text] = selected();
      if (text) this.insertPlainText(text);
    });
    checklistButton.addEventListener("click", () => {
      const lines = selected();
      if (lines.length > 0) this.insertNamesAsList(lines, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const lines = selected();
      if (lines.length > 0) this.insertNamesAsList(lines, "bullet");
    });
    if (this.panelMode) {
      const history = this.resultsEl.createEl("button", { cls: "nameforge-modal__panel-action", attr: { type: "button" } });
      setIcon(history.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_PREVIOUS_GENERATIONS);
      history.createSpan({ cls: "nameforge-modal__panel-action-label", text: "previous generations" });
      history.addEventListener("click", () => new PreviousGenerationsModal(this.app, this).open());
    }
    update();
  }

  /** Compound brief §1: the sections sentence's choices — the pack's `##` headings (for Mix packs,
   * its sources' headings), then whole pack. The first heading is chosen on every load. */
  private async updateSectionChoices(parsed: NamesFileData) {
    let choices: SectionOption[] = [];
    if (parsed.sectioned && parsed.sectioned.sections.length > 0) {
      choices = sectionOptions(parsed.sectioned);
    } else if (isCompoundPack(parsed)) {
      // §4.4: the titles across all parts, in order of first appearance.
      const titles = compoundTitles(compoundPartData(parsed));
      if (titles.length > 0) choices = [...titles.map((t) => ({ label: t, request: { section: t } })), wholePackOption()];
    } else if (parsed.packType === "mixPack") {
      const index = await this.scanFolderPacks();
      const seen = new Set<string>();
      for (const ref of parsed.mixSources ?? []) {
        const source = findPackInIndex(index, ref.packName);
        for (const option of source?.parsed.sectioned ? headingOptions(source.parsed.sectioned) : []) {
          if (seen.has(option.label.toLowerCase())) continue;
          seen.add(option.label.toLowerCase());
          choices.push(option);
        }
      }
      if (choices.length > 0) choices.push(wholePackOption());
    }
    this.sectionChoices = choices;
    this.sectionChoiceIndex = 0;
    this.sectionLabelsShown = true;
    this.renderSectionSentence();
  }

  /** Whether the loaded pack holds parts (people compound, or a compound place pack). */
  private compoundLoaded(): boolean {
    return isCompoundPack({ packType: this.currentPackType, placeGenerator: this.currentPlaceGenerator });
  }

  /** Whether the loaded pack picks names as written (List packs and list place packs). */
  private isListLoaded(): boolean {
    return this.currentPackType === "listPack" || (this.currentPackType === "placePack" && this.currentPlaceGenerator === "list");
  }

  /** The chosen section option, if the pack has any. */
  private get sectionChoice(): SectionOption | undefined {
    return this.sectionChoices[this.sectionChoiceIndex];
  }

  /** Whether whole-pack results carry their list's tag (§1.3; not offered for Mix packs). */
  private labelsOffered(): boolean {
    return ["listPack", "breakdownPack", "compoundPack", "placePack"].includes(this.currentPackType);
  }

  /** "Use the ‹male› names" or "Use the ‹whole pack› names, ‹showing› each name's list (Alfred · male)". */
  private renderSectionSentence() {
    const el = this.sectionSentenceEl;
    if (!el) return;
    this.retiredPresetText = undefined;
    el.empty();
    const choice = this.sectionChoice;
    el.toggle(this.activeSection === "markov" && !!choice);
    this.syncPillSpacing();
    if (!choice) return;
    const rerender = () => this.renderSectionSentence();
    el.appendText("Use the ");
    this.sentenceLink(
      el,
      choice.label,
      "The list to draw names from",
      () => this.sectionChoices.map((c, i) => ({ id: String(i), label: c.label })),
      String(this.sectionChoiceIndex),
      (id) => {
        this.sectionChoiceIndex = Number(id ?? 0);
        if (this.sectionChoice?.whole) this.sectionLabelsShown = true;
        rerender();
      },
    );
    el.appendText(" names");
    if (!choice.whole || !this.labelsOffered()) return;
    el.appendText(", ");
    this.sentenceLink(
      el,
      this.sectionLabelsShown ? "showing" : "hiding",
      "Show which list each name came from",
      () => [
        { id: "showing", label: "showing" },
        { id: "hiding", label: "hiding" },
      ],
      this.sectionLabelsShown ? "showing" : "hiding",
      (id) => {
        this.sectionLabelsShown = id !== "hiding";
        rerender();
      },
    );
    const example = this.sectionExample();
    el.appendText(` each name's list (${this.sectionLabelsShown ? `${example.name} · ${example.tag}` : example.name})`);
  }

  /** The bracketed example: the pack's first heading and one of its names. */
  private sectionExample(): { name: string; tag: string } {
    if (this.currentCompound && this.compoundLoaded()) {
      const data = compoundPartData(this.currentCompound);
      const title = compoundTitles(data)[0];
      const fragments = compoundPartsFor(data, title).map((names) => names[0]).filter((n) => n !== undefined);
      if (title && fragments.length > 0) return { name: joinCompoundParts(fragments, this.currentCompound.compoundJoining ?? "joined"), tag: title };
    }
    const first = this.currentSectioned ? labelledLists(this.currentSectioned).find((l) => l.tag) : undefined;
    return first ? { name: first.names[0], tag: first.tag! } : { name: "Alfred", tag: "male" };
  }

  private async generateSelectedCount() {
    if (this.activeSection === "settlementNames") {
      await this.runSettlementNames();
      return;
    }
    if (this.activeSection === "placeShapes" && this.placeIsBritain()) {
      await this.runBritishPlace(this.britishPlaceState());
      return;
    }
    // Place names' British river names: the river engine's British setting, with the place names region.
    const placeRivers = this.activeSection === "placeShapes" && this.placeIsRivers();
    if (this.activeSection === "riverNames" || placeRivers) {
      const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;
      const setting: RiverSetting = placeRivers ? "british" : this.riverSetting;
      const british = setting === "british";
      const region = placeRivers ? this.selectedRegion : this.riverRegion;
      const catalogue = await this.readyCatalogue();
      const biome = british ? undefined : catalogue.find(this.land("river").biome);
      const result = generateRiverNames({
        catalogue,
        setting,
        region: british ? region : undefined,
        biome: biome?.id,
        peoples: this.riverPeoples.mode,
        peoplesTradition: this.riverPeoples.tradition,
        count: this.generationCount,
        seed: seedOverride,
        faithfulness: this.plugin.settings.faithfulness,
        strictness: this.plugin.settings.strictness,
      });
      this.currentSeed = result.seed;
      this.renderRecipeResults(
        result.names.map((n) => ({ text: n.text, hasPlaceholder: n.hasPlaceholder, etymology: "" }) as GeneratedName),
        "none",
      );
      // History keeps the brief's short setting names ("river names · British"), not the menu label.
      const settingLabel = british ? "British" : RIVER_SETTINGS.find((s) => s.id === setting)!.label;
      // Tribal brief §19.5: "river names · New Land · savannah" when a biome is set.
      const peoples = this.riverPeoples.mode === "placeholder" ? " · peoples as placeholders" : "";
      const label = `${RIVER_NAMES_HISTORY_NAME} · ${settingLabel}${biome ? ` · ${biomeInline(biome)}` : ""}${peoples}`;
      await this.recordGenerationHistory(result.names.length, british ? withRegion(label, region) : label);
      this.setStatus(result.notice ?? "");
      return;
    }
    if (this.activeSection === "placeShapes") {
      // Land brief §7: the culture's own land choice (Homeland and Any terrain change nothing).
      await this.runWorldPlace(this.worldPlaceState());
      return;
    }
    if (this.activeSection === "nameAgeing") {
      await this.runAgeing();
      return;
    }
    if (this.activeSection === "nameTakeover") {
      this.takeoverView.resultsEl = this.resultsEl;
      await this.takeoverView.run(this.generationCount);
      return;
    }
    if (this.activeSection === "tribalNames") {
      await this.runTribalNames();
      return;
    }
    const groupFamily = familyForSection(this.activeSection);
    if (groupFamily) {
      await this.runGroupNames(groupFamily);
      return;
    }
    if (BYNAME_SECTIONS.includes(this.activeSection)) {
      await this.runBynames(this.activeSection as BynameModule);
      return;
    }
    if (VESSEL_SECTIONS.includes(this.activeSection)) {
      await this.runVessels(this.activeSection as VesselModule);
      return;
    }
    if (WILDS_LIKE_SECTIONS.includes(this.activeSection)) {
      await this.runWilds(this.activeSection as WildsLikeModule);
      return;
    }
    if (WATERS_SECTIONS.includes(this.activeSection)) {
      await this.runWaters(this.activeSection as WatersModule);
      return;
    }
    if (this.activeSection === "realms") {
      await this.runRealms();
      return;
    }
    if (this.activeSection === "peoplesTongues") {
      await this.runPeoples();
      return;
    }
    if (this.activeSection === "routeNames") {
      await this.runRoutes();
      return;
    }
    if (this.activeSection === "streetNames") {
      await this.runStreets();
      return;
    }
    if (this.activeSection === "innNames") {
      await this.runInns();
      return;
    }
    if (this.activeSection === "monumentNames") {
      await this.runMonuments();
      return;
    }
    if (this.activeSection === "buildingNames") {
      await this.runBuildings();
      return;
    }
    if (this.activeSection === "settlementKit") {
      await this.runKit();
      return;
    }
    if (this.activeSection === "eventNames") {
      await this.runEvents();
      return;
    }
    if (this.activeSection === "moneyNames") {
      await this.runMoney();
      return;
    }
    if (this.activeSection === "calendarNames" || this.activeSection === "skyNames") {
      await this.runTime(this.activeSection === "skyNames" ? "sky" : "calendar");
      return;
    }
    if (THING_SECTIONS.includes(this.activeSection)) {
      await this.runThings(thingModuleOfSection(this.activeSection)!);
      return;
    }
    if (this.activeSection === "deityNames") {
      await this.runDeities();
      return;
    }
    if (this.activeSection === "sacredPlaces") {
      await this.runSacredPlaces();
      return;
    }
    const colonialPart = COLONIAL_SECTION_PART[this.activeSection];
    if (colonialPart) {
      await this.runColonialPlace(colonialPart, this.colonialPlaceState(colonialPart));
      return;
    }
    if (this.activeSection !== "markov") {
      // Placeholder sections have no packs yet — leave the current results untouched.
      this.setStatus(`${SECTION_LABELS[this.activeSection]} has no packs yet.`);
      return;
    }
    if (this.currentPackType === "recipePack") {
      await this.runRecipe();
      return;
    }
    if (isPlacePresetType(this.currentPackType)) {
      await this.runPlacePreset();
      return;
    }
    if (this.currentPackType === "tribalPreset") {
      await this.runTribalPreset();
      return;
    }
    if (this.currentPackType === "bynamePreset") {
      await this.runBynamePreset();
      return;
    }
    if (this.currentPackType === "vesselPreset") {
      await this.runVesselPreset();
      return;
    }
    if (this.currentPackType === "wildsPreset") {
      await this.runWildsPreset();
      return;
    }
    if (this.currentPackType === "watersPreset") {
      await this.runWatersPreset();
      return;
    }
    if (this.currentPackType === "realmPreset") {
      await this.runRealmPreset();
      return;
    }
    if (this.currentPackType === "routePreset") {
      await this.runRoutePreset();
      return;
    }
    if (this.currentPackType === "streetPreset") {
      await this.runStreetPreset();
      return;
    }
    if (this.currentPackType === "innPreset") {
      await this.runInnPreset();
      return;
    }
    if (this.currentPackType === "monumentPreset") {
      await this.runMonumentPreset();
      return;
    }
    if (this.currentPackType === "buildingPreset") {
      await this.runBuildingPreset();
      return;
    }
    if (this.currentPackType === "kitPreset") {
      await this.runKitPreset();
      return;
    }
    if (this.currentPackType === "eventPreset") {
      await this.runEventPreset();
      return;
    }
    if (this.currentPackType === "moneyPreset") {
      await this.runMoneyPreset();
      return;
    }
    if (this.currentPackType === "calendarPreset" || this.currentPackType === "skyPreset") {
      await this.runTimePreset();
      return;
    }
    if (this.currentPackType === "peoplePreset") {
      await this.runPeoplePreset();
      return;
    }
    if (this.currentPackType === "thingPreset") {
      await this.runThingPreset();
      return;
    }
    if (this.currentPackType === "deityPreset") {
      await this.runDeityPreset();
      return;
    }
    if (this.currentPackType === "groupPreset") {
      await this.runGroupPreset();
      return;
    }
    if (this.currentTemplateError) {
      this.setStatus(this.currentTemplateError);
      return;
    }
    const seedOverride = this.seedLocked ? parseSeedInput(this.seedInputEl?.value) : undefined;

    if (this.currentCompound && this.compoundLoaded()) {
      // Compound brief §4.4, §4.5: a chosen title resolves the parts; whole pack with labels picks a
      // title per name; whole pack without labels uses every part's names, as before.
      const data = compoundPartData(this.currentCompound ?? {});
      const choice = this.sectionChoice;
      const options = {
        count: this.generationCount,
        ...compoundSettings(this.currentCompound ?? {}),
        // Place generators brief §2.3: a compound place pack's breakdown parts use the place model.
        ...(this.currentPackType === "placePack" ? { breakdownModel: "place" as const, placeOptions: placeBuildOptions(this.currentCompound ?? {}) } : {}),
        faithfulness: this.plugin.settings.faithfulness,
        strictness: this.plugin.settings.strictness,
        seed: seedOverride,
      };
      let names: string[];
      let tags: (string | undefined)[] | undefined;
      let seed: number;
      let small: string[];
      if (choice?.whole && this.sectionLabelsShown) {
        const result = generateCompoundTitled(data, options);
        names = result.names.map((n) => n.name);
        tags = result.names.map((n) => n.tag);
        seed = result.seed;
        small = result.loosened.map((l) => smallListNotice(`Part ${l.part} “${l.title}”`, l.count));
      } else {
        const title = choice && !choice.whole ? choice.label : undefined;
        const parts = compoundPartsFor(data, title);
        const result = generateCompoundNamesDetailed(parts, options);
        names = result.names;
        seed = result.seed;
        small = (result.loosened ?? []).map((i) => smallListNotice(`Part ${i + 1}${title ? ` “${title}”` : ""}`, parts[i].length));
      }

      if (names.length === 0) {
        this.renderResults([], "Select a pack with names to generate from.");
        this.setStatus("No names available to generate from.");
        return;
      }

      this.currentSeed = seed;
      this.renderResults(names, undefined, tags);
      await this.recordGenerationHistory(names.length);
      this.setStatus(small.join(" "));
      return;
    }

    if (this.currentPackType === "mixPack") {
      const mixPath = this.plugin.settings.namesFilePath;
      if (!mixPath) {
        this.renderResults([], "Select a mix pack to generate from.");
        this.setStatus("No mix pack selected.");
        return;
      }

      const index = await this.scanFolderPacks();
      const mixEntry = index.find((entry) => entry.path === normalizePath(mixPath));
      if (!mixEntry || mixEntry.parsed.packType !== "mixPack") {
        this.renderResults([], "Select a mix pack to generate from.");
        this.setStatus("Mix pack not found. Reselect it from the pack list.");
        return;
      }

      const mixData = mixEntry.parsed;
      if (mixEntry.templateError) {
        this.renderResults([], mixEntry.templateError);
        this.setStatus(mixEntry.templateError);
        return;
      }
      const choice = this.sectionChoice;
      const resolved = resolveMixSources(normalizePath(mixPath), mixData, index, undefined, choice && !choice.whole ? choice.request : undefined);

      if (resolved.error) {
        this.renderResults([], resolved.error);
        this.setStatus(resolved.error);
        return;
      }

      const result = generateMixNamesDetailed(resolved.sources, {
        placeOptions: resolved.placeParts && placeBuildOptions(resolved.placeParts),
        count: this.generationCount,
        faithfulness: this.plugin.settings.faithfulness,
        strictness: this.plugin.settings.strictness,
        seed: seedOverride,
      });

      if (result.names.length === 0) {
        this.renderResults([], "Select a pack with names to generate from.");
        this.setStatus("No names available to generate from the mix sources.");
        return;
      }

      this.currentSeed = result.seed;
      this.renderResults(result.names);
      await this.recordGenerationHistory(result.names.length);
      this.setStatus("");
      return;
    }

    // Compound brief §1.3: whole pack with labels — each name comes from one list and carries its tag.
    const choice = this.sectionChoice;
    if (choice?.whole && this.sectionLabelsShown && this.labelsOffered() && this.currentSectioned) {
      const result = generateLabelledNames(labelledLists(this.currentSectioned), {
        generator: this.isListLoaded() ? "list" : this.currentPackType === "placePack" ? "place" : "breakdown",
        placeOptions: placeBuildOptions(this.currentPlaceParts),
        count: this.generationCount,
        faithfulness: this.plugin.settings.faithfulness,
        strictness: this.plugin.settings.strictness,
        seed: seedOverride,
      });
      if (result.names.length === 0) {
        this.renderResults([], "Select a pack with names to generate from.");
        this.setStatus("No names available to generate from.");
        return;
      }
      this.currentSeed = result.seed;
      this.renderResults(result.names.map((n) => n.name), undefined, result.names.map((n) => n.tag));
      await this.recordGenerationHistory(result.names.length);
      this.setStatus(result.small.map((l) => smallListNotice(l.tag ?? "untitled", l.count)).join(" "));
      return;
    }

    // §10: a chosen section narrows the names. Compound brief §2.3: a small Breakdown section is
    // used as chosen, loosened, with a notice — never swapped for the whole pack.
    let namesText = this.currentNamesText;
    let sectionNotices: string[] = [];
    let loosened: { allowSourceCopies: boolean; strictness: number } | undefined;
    let usedSection: string | undefined;
    if (choice && !choice.whole && this.currentSectioned) {
      const selection = selectSectionNames(this.currentSectioned, choice.request);
      namesText = selection.names.join("\n");
      sectionNotices = selection.notices;
      if (this.currentPackType === "breakdownPack" || (this.currentPackType === "placePack" && this.currentPlaceGenerator === "breakdown")) {
        loosened = breakdownSettingsFor(selection.names.length, this.plugin.settings.strictness ?? 3);
        if (!loosened.allowSourceCopies) loosened = undefined;
        else sectionNotices.push(smallListNotice(selection.used, selection.names.length));
      }
      usedSection = selection.used;
    }
    const result = generateNamesFromSource(
      namesText,
      this.currentPackType,
      this.generationCount,
      this.plugin.settings,
      seedOverride,
      loosened,
      this.currentPlaceGenerator,
      this.currentPlaceParts,
    );

    if (result.names.length === 0) {
      if (usedSection && usedSection !== "the whole pack") {
        this.renderResults([], emptyListNotice(usedSection));
        this.setStatus(emptyListNotice(usedSection));
        return;
      }
      this.renderResults([], "Select a pack with names to generate from.");
      this.setStatus("No names available to generate from.");
      return;
    }

    this.currentSeed = result.seed;
    this.renderResults(result.names);
    await this.recordGenerationHistory(result.names.length);
    this.setStatus(sectionNotices.join(" "));
  }

  /**
   * Appends the just-used seed to the config file's generation history,
   * most-recent first, capped at MAX_HISTORY_ENTRIES.
   */
  /** The module whose history the previous generations list shows: the active one. */
  public historySectionShown(): NameForgeSection {
    return this.activeSection;
  }

  private async recordGenerationHistory(count: number, packName?: string, block?: string) {
    if (this.currentSeed === null) return;
    const entry: GenerationHistoryEntry = {
      packName: packName ?? (this.plugin.settings.packName || "nameForge"),
      timestamp: formatHistoryTimestamp(new Date()),
      seed: this.currentSeed,
      count,
      ...(block ? { block } : {}),
    };
    this.plugin.settings.previousGenerations = [
      entry,
      ...(this.plugin.settings.previousGenerations ?? []),
    ].slice(0, MAX_HISTORY_ENTRIES);
    await this.plugin.saveSettings();
  }

  private async copySeedToClipboard() {
    const value = this.seedInputEl?.value?.trim();
    if (!value) {
      this.setStatus("No seed to copy yet.");
      return;
    }
    await navigator.clipboard.writeText(value);
    this.setStatus("");
  }

  private updateSeedLockButton() {
    if (!this.seedLockButton) return;
    this.seedLockButton.classList.toggle("is-active", this.seedLocked);
    this.seedLockButton.setAttribute("aria-pressed", String(this.seedLocked));
    this.seedLockButton.setAttribute(
      "title",
      this.seedLocked ? "Seed locked — Generate will reuse it" : "Seed unlocked — Generate will randomize"
    );
  }

  private buildSeedControls(container: HTMLElement) {
    this.seedInputEl = container.createEl("input", {
      cls: "nameforge-modal__seed-input",
      attr: {
        type: "text",
        placeholder: "Seed",
        title: "Seed used for the last generation. Lock it, then Generate again to reproduce that batch.",
      },
    });
    this.seedInputEl.value = this.currentSeed !== null ? String(this.currentSeed) : "";

    this.seedLockButton = container.createEl("button", {
      cls: "nameforge-modal__icon-action",
      attr: { type: "button", "aria-pressed": String(this.seedLocked) },
    });
    setIcon(this.seedLockButton, ICON_SEED_LOCK);
    this.seedLockButton.addEventListener("click", () => {
      this.seedLocked = !this.seedLocked;
      this.updateSeedLockButton();
    });
    this.updateSeedLockButton();

    const copyButton = container.createEl("button", {
      cls: "nameforge-modal__icon-action",
      attr: { type: "button", title: "Copy seed" },
    });
    setIcon(copyButton, ICON_SEED_COPY);
    copyButton.addEventListener("click", () => {
      void this.copySeedToClipboard();
    });

    const historyButton = container.createEl("button", {
      cls: "nameforge-modal__icon-action",
      attr: { type: "button", title: "Previous generations" },
    });
    setIcon(historyButton, ICON_PREVIOUS_GENERATIONS);
    historyButton.addEventListener("click", () => {
      if (this.activeSection === "nameAgeing") new AgeingHistoryModal(this.app, this).open();
      else new PreviousGenerationsModal(this.app, this).open();
    });
  }

  private renderResults(names: string[], placeholderMessage?: string, tags?: (string | undefined)[]) {
    if (!this.resultsEl) {
      return;
    }

    this.resultsEl.empty();

    const list = this.resultsEl.createEl("ul", { cls: "nameforge-modal__results-list" });

    const actions = this.resultsEl.createDiv({ cls: "nameforge-modal__results-actions" });

    const seedGroup = actions.createDiv({ cls: "nameforge-modal__seed-group" });
    this.buildSeedControls(seedGroup);

    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const insertButton = buttonsGroup.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Insert" },
    });
    setIcon(insertButton, ICON_TEXT_INSERT);
    const checklistButton = buttonsGroup.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Insert checklist" },
    });
    setIcon(checklistButton, ICON_CHECKLIST_INSERT);
    const bulletButton = buttonsGroup.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Insert bullet list" },
    });
    setIcon(bulletButton, ICON_BULLET_INSERT);

    const getSelectedNames = (): string[] =>
      Array.from(list.querySelectorAll("li.is-selected")).map(resultName);

    const updateInsertButtons = () => {
      const selected = getSelectedNames();
      insertButton.disabled = selected.length !== 1;
      checklistButton.disabled = selected.length === 0;
      bulletButton.disabled = selected.length === 0;
    };

    this.clearResultsSelection = () => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      updateInsertButtons();
    };

    if (placeholderMessage) {
      list.createEl("li", { cls: "nameforge-modal__placeholder", text: placeholderMessage });
    } else {
      names.forEach((name, i) => {
        // §1.3: the name lives in a data attribute; the tag is display-only.
        const item = list.createEl("li", { text: name, attr: { "data-name": name } });
        const tag = tags?.[i];
        if (tag) item.createSpan({ cls: "nameforge-modal__result-tag", text: ` · ${tag}` });
        item.addEventListener("click", () => {
          item.classList.toggle("is-selected");
          updateInsertButtons();
        });
      });
    }

    insertButton.addEventListener("click", () => {
      const [name] = getSelectedNames();
      if (name) this.insertPlainText(name);
    });
    checklistButton.addEventListener("click", () => {
      const selected = getSelectedNames();
      if (selected.length > 0) this.insertNamesAsList(selected, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const selected = getSelectedNames();
      if (selected.length > 0) this.insertNamesAsList(selected, "bullet");
    });

    if (this.panelMode) {
      const createPack = this.resultsEl.createEl("button", {
        cls: "nameforge-modal__panel-action",
        attr: { type: "button" },
      });
      setIcon(createPack.createSpan({ cls: "nameforge-modal__panel-action-icon" }), ICON_CREATE_PACKS);
      createPack.createSpan({
        cls: "nameforge-modal__panel-action-label",
        text: "create name pack",
      });
      createPack.addEventListener("click", () => {
        new NameForgeEditorModal(this.app, this, "", "").open();
      });

      const previousGenerations = this.resultsEl.createEl("button", {
        cls: "nameforge-modal__panel-action",
        attr: { type: "button" },
      });
      setIcon(
        previousGenerations.createSpan({ cls: "nameforge-modal__panel-action-icon" }),
        ICON_PREVIOUS_GENERATIONS,
      );
      previousGenerations.createSpan({
        cls: "nameforge-modal__panel-action-label",
        text: "previous generations",
      });
      previousGenerations.addEventListener("click", () => {
        new PreviousGenerationsModal(this.app, this).open();
      });
    }

    updateInsertButtons();
  }

  private getActiveEditor(): Editor | undefined {
    return this.app.workspace.activeEditor?.editor;
  }

  private insertPlainText(name: string) {
    const editor = this.getActiveEditor();
    if (!editor) {
      this.setStatus("No active note to insert into. Click into a note first.");
      return;
    }

    editor.replaceSelection(name);
    editor.focus();
    this.dismissAfterInsert();
  }

  private insertNamesAsList(names: string[], listType: "bullet" | "checklist") {
    if (names.length === 0) {
      return;
    }

    const editor = this.getActiveEditor();
    if (!editor) {
      this.setStatus("No active note to insert into. Click into a note first.");
      return;
    }

    const marker = listType === "checklist" ? "- [ ] " : "- ";
    const emptyMarkerPattern = listType === "checklist"
      ? /^(\s*)[-*+]\s\[ \]\s$/
      : /^(\s*)[-*+]\s$/;

    const cursor = editor.getCursor();
    const lineText = editor.getLine(cursor.line);

    let from = cursor;
    let insertion: string;

    if (/^\s*$/.test(lineText)) {
      // Blank line: insert directly, no leading newline.
      insertion = names.map((name) => `${marker}${name}`).join("\n");
    } else if (cursor.ch === lineText.length && emptyMarkerPattern.test(lineText)) {
      // Cursor right after an empty, type-matching marker: reuse it for the first name.
      const indent = lineText.match(emptyMarkerPattern)?.[1] ?? "";
      const [first, ...rest] = names;
      insertion = first + rest.map((name) => `\n${indent}${marker}${name}`).join("");
    } else {
      // Real content on the line: insert at the END of the line, then newline + list,
      // so mid-line text is never split.
      from = { line: cursor.line, ch: lineText.length };
      insertion = "\n" + names.map((name) => `${marker}${name}`).join("\n");
    }

    editor.replaceRange(insertion, from);
    this.setStatus("");
    this.clearResultsSelection();
  }

  public setStatus(message: string) {
    if (this.statusEl) {
      this.statusEl.textContent = message;
    }
  }

  /** Map packName → selector-style icon id from packs currently in the folder. */
  public async buildPackIconByName(): Promise<Map<string, string>> {
    const iconsByName = new Map<string, string>();
    const folderPath = this.getFolderPath();
    if (!folderPath) return iconsByName;

    const folder = this.app.vault.getFolderByPath(normalizePath(folderPath));
    if (!folder) return iconsByName;

    for (const child of folder.children) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      try {
        const content = await this.app.vault.cachedRead(child);
        if (isRecipeContent(content)) {
          iconsByName.set(child.basename, packTypeIconId("recipePack"));
          continue;
        }
        if (!isValidNamePackContent(content)) continue;
        const parsed = parseNamesFileContent(content);
        if (!parsed.packName) continue;
        iconsByName.set(
          parsed.packName,
          packTypeIconId(parsed.packType, packSubGenerator(parsed.packType, parsed.compoundGenerator)),
        );
      } catch {
        continue;
      }
    }

    return iconsByName;
  }

  public async scanFolderPacks(): Promise<MixPackIndexEntry[]> {
    const index: MixPackIndexEntry[] = [];
    const folderPath = this.getFolderPath();
    if (!folderPath) return index;

    const folder = this.app.vault.getFolderByPath(normalizePath(folderPath));
    if (!folder) return index;

    for (const child of folder.children) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      try {
        const content = await this.app.vault.cachedRead(child);
        if (!isValidNamePackContent(content)) continue;
        index.push({ path: child.path, parsed: parseNamesFileContent(content) });
      } catch {
        continue;
      }
    }

    for (const entry of index) {
      if (!entry.parsed.templateOf) continue;
      const resolved = await this.resolvePackTemplate(entry.path, entry.parsed);
      entry.parsed = resolved.parsed;
      if (resolved.error) entry.templateError = resolved.error;
    }
    return index;
  }

  /** Template packs of one type (or word lists), for "Start from template" in the editor. */
  /** The user's own template notes of the given pack types, with their names or parts, for the templates pane. */
  public async listTemplates(kinds: NamePackType[]): Promise<TemplateEntry[]> {
    const folderPath = this.getFolderPath();
    const folder = folderPath ? this.app.vault.getFolderByPath(normalizePath(folderPath)) : null;
    if (!folder) return [];
    const out: TemplateEntry[] = [];
    for (const child of folder.children) {
      if (!(child instanceof TFile) || child.extension !== "md") continue;
      try {
        const content = await this.app.vault.cachedRead(child);
        if (!isValidNamePackContent(content)) continue;
        const parsed = parseNamesFileContent(content);
        if (!parsed.template || !kinds.includes(parsed.packType)) continue;
        out.push(
          isCompoundPack(parsed)
            ? { name: child.basename, parts: parsed.parts ?? [], partTexts: compoundPartData(parsed).map(serialiseCompoundPart) }
            : { name: child.basename, names: parsed.names, placeGenerator: parsed.placeGenerator },
        );
      } catch {
        continue;
      }
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }

  public async listFolderPacks(): Promise<{
    path: string;
    packName: string;
    packType: NamePackType;
    compoundGenerator?: CompoundGenerator;
  }[]> {
    const index = await this.scanFolderPacks();
    return index.filter((entry) => !entry.parsed.template).map((entry) => ({
      path: entry.path,
      packName: entry.parsed.packName || entry.path.split("/").pop()?.replace(/\.md$/i, "") || entry.path,
      packType: entry.parsed.packType,
      compoundGenerator: entry.parsed.compoundGenerator,
    }));
  }
}

/** Read-only guide to the colonial traditions usable for this part; clicking one selects it. */
class TraditionGuideModal extends Modal {
  constructor(
    app: App,
    private readonly part: ColonialPart,
    private readonly onSelect: (traditionId: string | undefined) => void,
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.setText("Tradition guide");
    this.modalEl.addClass("nameforge-guide-modal");
    const list = this.contentEl.createDiv({ cls: "nameforge-guide-modal__list" });
    for (const tradition of COLONIAL_TRADITIONS) {
      const available = tradition.parts.includes(this.part);
      if (!available) continue;
      const entry = list.createDiv({
        cls: "nameforge-guide-modal__entry" + (available ? "" : " is-unavailable"),
        attr: available ? { role: "button", tabindex: "0" } : {},
      });
      const heading = entry.createDiv({ cls: "nameforge-guide-modal__heading" });
      heading.createSpan({ cls: "nameforge-guide-modal__name", text: traditionLabel(this.part, tradition.id, tradition.label) });
      heading.createSpan({ cls: "nameforge-guide-modal__parts", text: partsNote(tradition.parts) });
      entry.createDiv({ cls: "nameforge-guide-modal__text", text: tradition.guide });
      if (available) {
        entry.addEventListener("click", () => {
          this.onSelect(tradition.id === "general" ? undefined : tradition.id);
          this.close();
        });
      }
    }
    this.contentEl.createEl("p", { cls: "nameforge-guide-modal__credit", text: "Above text created by Claude.ai" });
  }

  onClose() {
    this.contentEl.empty();
  }
}

/** The ageing run history — separate from generation history, reached from the ageing section. */
class AgeingHistoryModal extends Modal {
  constructor(
    app: App,
    private parent: NameForgeModal,
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.setText("Ageing history");
    this.modalEl.addClass("nameforge-history-modal");
    const { contentEl } = this;
    contentEl.addClass("nameforge-history-modal__content");
    const history = this.parent.plugin.settings.ageingHistory ?? [];
    if (history.length === 0) {
      contentEl.createDiv({ cls: "nameforge-history-modal__empty", text: "No ageing runs yet." });
      return;
    }
    const list = contentEl.createDiv({ cls: "nameforge-history-modal__list" });
    for (const entry of history) {
      const row = list.createDiv({ cls: "nameforge-history-modal__row" });
      setIcon(row.createSpan({ cls: "nameforge-history-modal__pack-icon" }), SECTION_ICONS.nameAgeing);
      row.createSpan({ cls: "nameforge-history-modal__pack-name", text: entry.label });
      row.createSpan({ cls: "nameforge-history-modal__seed", text: String(entry.seed) });
      const copy = row.createEl("button", { cls: "nameforge-history-modal__copy", attr: { type: "button", title: "Copy seed" } });
      setIcon(copy, ICON_SEED_COPY);
      copy.addEventListener("click", (event) => {
        event.stopPropagation();
        void navigator.clipboard.writeText(String(entry.seed));
      });
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

/** Headerless list of prior generations (Forge panel only). */
class PreviousGenerationsModal extends Modal {
  constructor(
    app: App,
    private parent: NameForgeModal,
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.empty();
    this.titleEl.hide();
    this.modalEl.addClass("nameforge-history-modal");

    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("nameforge-history-modal__content");

    void this.renderList(contentEl);
  }

  onClose() {
    this.contentEl.empty();
  }

  private async renderList(container: HTMLElement) {
    // Each module shows only its own history (river names only in river names, and so on).
    const section = this.parent.historySectionShown();
    const history = (this.parent.plugin.settings.previousGenerations ?? []).filter(
      (entry) => historySection(entry.packName) === section,
    );
    if (history.length === 0) {
      container.createDiv({
        cls: "nameforge-history-modal__empty",
        text: "No previous generations yet.",
      });
      return;
    }

    const iconsByName = await this.parent.buildPackIconByName();
    const list = container.createDiv({ cls: "nameforge-history-modal__list" });

    for (const entry of history) {
      const row = list.createDiv({ cls: "nameforge-history-modal__row" });
      const iconEl = row.createSpan({ cls: "nameforge-history-modal__pack-icon" });
      const entrySection = historySection(entry.packName);
      setIcon(
        iconEl,
        entrySection === "markov"
          ? iconsByName.get(entry.packName) ?? ICON_BREAKDOWN_PACK
          : entry.packName.startsWith(GENERIC_PLACE_NAMES_HISTORY_NAME)
          ? ICON_GENERIC_PLACE_NAMES
          : SECTION_ICONS[entrySection],
      );
      row.createSpan({
        cls: "nameforge-history-modal__pack-name",
        text: entry.packName || "nameForge",
      });
      row.createSpan({
        cls: "nameforge-history-modal__seed",
        text: String(entry.seed),
      });
      const copyButton = row.createEl("button", {
        cls: "nameforge-history-modal__copy",
        attr: { type: "button", title: "Copy seed" },
      });
      setIcon(copyButton, ICON_SEED_COPY);
      copyButton.addEventListener("click", (event) => {
        event.stopPropagation();
        void navigator.clipboard.writeText(String(entry.seed));
      });
      // Settlement kit §1.2: a kit's row shows its block again (no regeneration).
      const block = entry.block;
      if (block) {
        row.addClass("is-clickable");
        row.setAttribute("title", "Show this settlement again");
        row.addEventListener("click", () => {
          this.parent.showKitBlock(block);
          this.close();
        });
      }
    }
  }
}

const NAME_TEXTAREA_PLACEHOLDER =
  "Paste names as CSV, one per line, or space-separated; or a mix. nameForge tidies them up.\n\nKeelin\nOsbert\nBrynn\nMarusa\n\nor\n\nKeelin, Osbert, Brynn, Marusa\n\nor\n\nKeelin Osbert Brynn Marusa\n\n---\n\n# pack name\nThe name of the pack. It's used instead of the Pack Name box, which can be left empty. Without it, the Pack Name box (or YAML packName) names the pack.\n\n## pack separator\nThe pack separator is used to divide a name pack into various segments such as male, female, noble, saints, child, or other types of names.";
const PLACE_TEXTAREA_PLACEHOLDER =
  "Paste names as CSV, one per line, or space-separated; or a mix. nameForge tidies them up.\n\nThael\nBehem\nPresburg\nKelheim\n\nor\n\nThael, Behem, Presburg, Kelheim\n\n---\n\n# pack name\nThe name of the pack. It's used instead of the Pack Name box, which can be left empty. Without it, the Pack Name box (or YAML packName) names the pack.\n\n## pack separator\nThe pack separator is used to divide a name pack into various segments such as towns, villages, ports, rivers, or other types of place names.";

/** The editor's text boxes: one per text tab. */
type TextPane = "breakdownPack" | "listPack" | "placePack" | "biome";

class NameForgeEditorModal extends Modal {
  private parent: NameForgeModal;
  /** The active tab's text box (one of textPanes), or null on the tabs without one. */
  private inputEl: HTMLTextAreaElement | null = null;
  private textPanes: Partial<Record<TextPane, HTMLTextAreaElement>> = {};
  private packNameInput: HTMLInputElement | null = null;
  private breakdownButton: HTMLButtonElement | null = null;
  private listButton: HTMLButtonElement | null = null;
  private compoundButton: HTMLButtonElement | null = null;
  private placeButton: HTMLButtonElement | null = null;
  private mixButton: HTMLButtonElement | null = null;
  /** Land brief §9.4: the editor is creating or editing a biome pack. */
  private biomeMode = false;
  private biomeButton: HTMLButtonElement | null = null;
  /** The templates pane, beside the stage's current pane. */
  private templatesButton: HTMLButtonElement | null = null;
  private templatesPaneEl: HTMLElement | null = null;
  private templatesOpen = false;
  private biomeRowEl: HTMLElement | null = null;
  private biomeBaseSelect: HTMLSelectElement | null = null;
  /** Wizard retirement brief §5.3: the line under the name when it matches a built-in biome. */
  private biomeReplacesEl: HTMLElement | null = null;
  /** Pack names and biome marks brief §2: the line under it when the name or phrase clashes with another note or biome. */
  private biomeProblemEl: HTMLElement | null = null;
  /** Whether the user has picked "Start from" themselves, so typing a built-in's name stops choosing it for them. */
  private biomeBaseChosen = false;
  private biomePhraseInput: HTMLInputElement | null = null;
  /** The text last put in the textarea from a base, to tell whether it has been edited since. */
  private biomeFilled = "";
  /** The file being edited, when the pack name matches an existing biome pack. */
  private biomeEditing: string | undefined;
  private stageEl: HTMLElement | null = null;
  private selectedPackType: NamePackType = "breakdownPack";
  private initialText: string;
  private initialPackName: string;

  private compoundSectionEl: HTMLElement | null = null;
  /** Compound brief §5: the people compound section's sentences and part boxes. */
  private peopleCompound: CompoundPartsEditor | null = null;
  /** Place generators brief §4: the Place pane — its sentence, the text box or the compound parts. */
  private placeSectionEl: HTMLElement | null = null;
  private placeSentenceEl: HTMLElement | null = null;
  private placeCompoundEl: HTMLElement | null = null;
  private placeCompound: CompoundPartsEditor | null = null;
  private placeGenerator: PlaceGenerator = "breakdown";

  private mixSectionEl: HTMLElement | null = null;
  private mixSourcesEl: HTMLElement | null = null;
  private mixHintEl: HTMLElement | null = null;
  private mixSources: MixSourceRef[] = [
    { packName: "", weight: 50 },
    { packName: "", weight: 50 },
  ];
  private mixAvailablePacks: { path: string; packName: string; packType: NamePackType }[] = [];

  constructor(app: App, parent: NameForgeModal, initialText: string, initialPackName: string) {
    super(app);
    this.parent = parent;
    this.initialText = initialText;
    this.initialPackName = initialPackName;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("nameforge-editor-window");
    contentEl.addClass("nameforge-editor-modal");

    const packNameRow = contentEl.createDiv({ cls: "nameforge-modal__pack-name-row" });
    packNameRow.createEl("label", { text: "Pack Name" });
    this.packNameInput = packNameRow.createEl("input", {
      cls: "nameforge-modal__pack-name-input",
      attr: {
        type: "text",
        placeholder: "nameForge Pack",
        value: this.initialPackName,
      },
    });
    this.packNameInput.value = this.initialPackName;
    this.biomeReplacesEl = contentEl.createDiv({ cls: "nameforge-modal__biome-replaces" });
    this.biomeReplacesEl.hide();
    this.biomeProblemEl = contentEl.createDiv({ cls: "nameforge-modal__biome-problem" });
    this.biomeProblemEl.hide();
    this.packNameInput.addEventListener("input", () => this.onBiomeNameInput());

    const typeToggle = contentEl.createDiv({ cls: "nameforge-modal__toggle-panel nameforge-modal__pack-type-toggle" });
    const addTypeButton = (label: string, iconId: string): HTMLButtonElement => {
      const button = typeToggle.createEl("button", { cls: "nameforge-modal__toggle-button" });
      setIcon(button.createSpan({ cls: "nameforge-modal__toggle-button-icon" }), iconId);
      button.createSpan({ text: label });
      return button;
    };
    this.breakdownButton = addTypeButton("Breakdown", ICON_BREAKDOWN_PACK);
    this.breakdownButton.addClass("is-pill-top-left");
    this.breakdownButton.addEventListener("click", () => {
      this.setPackType("breakdownPack");
    });

    this.listButton = addTypeButton("List", ICON_LIST_PACK);
    this.listButton.addEventListener("click", () => {
      this.setPackType("listPack");
    });

    this.compoundButton = addTypeButton("Compound", ICON_COMPOUND_BREAKDOWN_PACK);
    this.compoundButton.addEventListener("click", () => {
      this.setPackType("compoundPack");
    });

    this.mixButton = addTypeButton("Mix", ICON_MIX_PACK);
    this.mixButton.addClass("is-pill-top-right");
    this.mixButton.addEventListener("click", () => {
      this.setPackType("mixPack");
    });
    // Place and Biome sit on a second line.
    typeToggle.createDiv({ cls: "nameforge-modal__toggle-break" });
    this.placeButton = addTypeButton("Place", ICON_PLACE_PACK);
    this.placeButton.addClass("is-pill-bottom-left");
    this.placeButton.addEventListener("click", () => {
      this.setPackType("placePack");
    });

    // Land brief §9.4: a biome pack, starting from a base biome.
    this.biomeButton = addTypeButton("Biome", ICON_BIOME);
    this.biomeButton.addEventListener("click", () => {
      this.biomeMode = true;
      this.updateTypeButtons();
      void this.enterBiomeMode();
    });

    // The templates pane: icon only, on and off, separate from the pack type.
    this.templatesButton = typeToggle.createEl("button", {
      cls: "nameforge-modal__toggle-button nameforge-modal__templates-button is-pill-bottom-right",
      attr: { type: "button", "aria-label": "Templates", "aria-pressed": "false" },
    });
    setIcon(this.templatesButton.createSpan({ cls: "nameforge-modal__toggle-button-icon" }), ICON_SAVE_PRESET);
    this.templatesButton.addEventListener("click", () => {
      this.templatesOpen = !this.templatesOpen;
      this.updateTypeButtons();
    });


    // Biome packs: what they start from and how they read in a sentence.
    const biomeRow = (this.biomeRowEl = contentEl.createDiv({ cls: "nameforge-editor-modal__template-row" }));
    biomeRow.createSpan({ cls: "nameforge-editor-modal__template-label", text: "Start from" });
    this.biomeBaseSelect = biomeRow.createEl("select", { cls: "dropdown", attr: { "aria-label": "Start from" } });
    this.biomeBaseSelect.addEventListener("change", () => {
      this.biomeBaseChosen = true;
      this.refillBiome();
    });
    biomeRow.createSpan({ cls: "nameforge-editor-modal__template-label", text: "Phrase" });
    this.biomePhraseInput = biomeRow.createEl("input", { cls: "nameforge-editor-modal__phrase-input", attr: { type: "text", "aria-label": "Phrase" } });
    this.biomePhraseInput.addEventListener("input", () => void this.updateBiomeProblem());
    biomeRow.hide();

    // Fixed-height stage: the plain textarea, the compound section, and the mix
    // section are all absolutely positioned to fill it and shown/hidden as
    // alternates, so none of them can ever affect the stage's own box size.
    const stage = contentEl.createDiv({ cls: "nameforge-editor-modal__stage" });
    this.stageEl = stage;

    // Each text tab has its own box, so words typed under one never carry into another.
    const placeholders: Record<TextPane, string> = {
      breakdownPack: NAME_TEXTAREA_PLACEHOLDER,
      listPack: NAME_TEXTAREA_PLACEHOLDER,
      placePack: PLACE_TEXTAREA_PLACEHOLDER,
      biome: "",
    };
    for (const pane of Object.keys(placeholders) as TextPane[]) {
      this.textPanes[pane] = stage.createEl("textarea", {
        cls: "nameforge-modal__textarea nameforge-editor-modal__stage-pane",
        attr: { placeholder: placeholders[pane], rows: "12" },
      });
    }
    const initialPane = this.textPaneFor(this.parent.currentPackType);
    if (initialPane) this.textPanes[initialPane]!.value = this.initialText;

    this.buildCompoundSection(stage);
    this.buildPlaceSection(stage);
    this.buildMixSection(stage);
    this.templatesPaneEl = stage.createDiv({ cls: "nameforge-editor-modal__templates" });
    this.templatesPaneEl.hide();

    this.selectedPackType = this.parent.currentPackType;
    this.updateTypeButtons();
    void this.loadMixPackOptions();

    const controls = contentEl.createDiv({ cls: "nameforge-modal__controls" });
    const saveButton = controls.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Save names" },
    });
    setIcon(saveButton, ICON_SAVE);
    saveButton.addEventListener("click", () => {
      void this.saveNames();
    });

    const cancelButton = controls.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
      attr: { type: "button", title: "Cancel" },
    });
    setIcon(cancelButton, ICON_CANCEL);
    cancelButton.addEventListener("click", () => this.close());
  }

  private buildCompoundSection(container: HTMLElement) {
    this.compoundSectionEl = container.createDiv({
      cls: "nameforge-modal__compound-section nameforge-editor-modal__stage-pane",
    });

    this.peopleCompound = new CompoundPartsEditor(this.compoundSectionEl, COMPOUND_EXAMPLES, "Wulf\nBeorht\nEad");
  }

  /** Place generators brief §4.1: "Place pack will be a ‹breakdown› pack", then the text box or the parts. */
  private buildPlaceSection(container: HTMLElement) {
    const section = (this.placeSectionEl = container.createDiv({ cls: "nameforge-editor-modal__stage-pane nameforge-editor-modal__place-section" }));
    this.placeSentenceEl = section.createDiv({ cls: "nameforge-recipe-editor__sentence nameforge-modal__compound-sentence" });
    const box = this.textPanes.placePack;
    if (box) {
      box.removeClass("nameforge-editor-modal__stage-pane");
      box.addClass("nameforge-editor-modal__place-box");
      section.appendChild(box);
    }
    this.placeCompoundEl = section.createDiv({ cls: "nameforge-modal__compound-section nameforge-editor-modal__place-compound" });
    this.placeCompound = new CompoundPartsEditor(this.placeCompoundEl, PLACE_COMPOUND_EXAMPLES, "Ash\nThorn\nKings");
    this.renderPlaceSentence();
  }

  private renderPlaceSentence() {
    const el = this.placeSentenceEl;
    if (!el) return;
    el.empty();
    el.appendText("Place pack will be a ");
    menuLink(
      el,
      this.placeGenerator,
      "Breakdown makes new place names; list picks them as written; compound joins parts",
      (["breakdown", "list", "compound"] as const).map((v) => ({ id: v, label: v })),
      this.placeGenerator,
      (id) => this.setPlaceGenerator(id as PlaceGenerator),
    );
    el.appendText(" pack");
  }

  /** §4.4: breakdown and list share the text box; compound keeps its own parts while the modal is open. */
  private setPlaceGenerator(generator: PlaceGenerator) {
    this.placeGenerator = generator;
    this.renderPlaceSentence();
    this.updateTypeButtons();
  }

  private buildMixSection(container: HTMLElement) {
    this.mixSectionEl = container.createDiv({
      cls: "nameforge-modal__mix-section nameforge-editor-modal__stage-pane",
    });

    this.mixHintEl = this.mixSectionEl.createDiv({
      cls: "nameforge-modal__mix-hint",
      text: "Weights are relative. 10, 40, 50 is the same as 10%, 40%, 50%.",
    });

    this.mixSourcesEl = this.mixSectionEl.createDiv({ cls: "nameforge-modal__mix-sources" });

    const addButton = this.mixSectionEl.createEl("button", {
      cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg nameforge-modal__mix-add",
      attr: { type: "button", title: "Add source" },
    });
    setIcon(addButton, ICON_PLUS_SQUARE);
    addButton.addEventListener("click", () => {
      this.mixSources.push({ packName: "", weight: 50 });
      this.renderMixSourceRows();
    });

    this.renderMixSourceRows();
    this.mixSectionEl.hide();
  }

  private async loadMixPackOptions() {
    this.mixAvailablePacks = await this.parent.listFolderPacks();
    this.renderMixSourceRows();
    this.updateMixHint();
  }

  private updateMixHint() {
    if (!this.mixHintEl) return;
    if (this.mixAvailablePacks.length < 2) {
      this.mixHintEl.textContent = "Create at least two other packs first, then mix them here.";
      return;
    }
    this.mixHintEl.textContent = "Weights are relative. 10, 40, 50 is the same as 10%, 40%, 50%.";
  }

  private mixPercents(): number[] {
    const total = this.mixSources.reduce((sum, source) => sum + Math.max(0, source.weight), 0);
    if (total <= 0) return this.mixSources.map(() => 0);
    return this.mixSources.map((source) => Math.round((Math.max(0, source.weight) / total) * 100));
  }

  private renderMixSourceRows() {
    if (!this.mixSourcesEl) return;
    this.mixSourcesEl.empty();

    const percents = this.mixPercents();
    const selectedNames = this.mixSources.map((source) => source.packName).filter(Boolean);

    this.mixSources.forEach((source, index) => {
      const row = this.mixSourcesEl!.createDiv({ cls: "nameforge-modal__mix-source-row" });

      const select = row.createEl("select", { cls: "nameforge-modal__mix-source-select" });
      select.createEl("option", { text: "Select a pack…", attr: { value: "" } });
      for (const pack of this.mixAvailablePacks) {
        if (pack.packName !== source.packName && selectedNames.includes(pack.packName)) {
          continue;
        }
        const option = select.createEl("option", {
          text: pack.packName,
          attr: { value: pack.packName },
        });
        if (pack.packName === source.packName) {
          option.selected = true;
        }
      }
      select.addEventListener("change", () => {
        this.mixSources[index].packName = select.value;
        this.renderMixSourceRows();
      });

      const weightInput = row.createEl("input", {
        cls: "nameforge-modal__mix-weight",
        attr: {
          type: "number",
          min: "1",
          step: "1",
          title: "Relative weight",
        },
      });
      weightInput.value = String(source.weight > 0 ? source.weight : 1);
      weightInput.addEventListener("input", () => {
        const parsed = Number(weightInput.value);
        this.mixSources[index].weight = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
        this.updateMixPercentLabels();
      });

      row.createSpan({
        cls: "nameforge-modal__mix-percent",
        text: `${percents[index] ?? 0}%`,
      });

      const removeButton = row.createEl("button", {
        cls: "nameforge-modal__mix-remove",
        attr: { type: "button", title: "Remove source" },
      });
      setIcon(removeButton, ICON_CANCEL);
      removeButton.disabled = this.mixSources.length <= 2;
      removeButton.addEventListener("click", () => {
        if (this.mixSources.length <= 2) return;
        this.mixSources.splice(index, 1);
        this.renderMixSourceRows();
      });
    });
  }

  private updateMixPercentLabels() {
    if (!this.mixSourcesEl) return;
    const percents = this.mixPercents();
    const labels = this.mixSourcesEl.querySelectorAll(".nameforge-modal__mix-percent");
    labels.forEach((label, index) => {
      label.textContent = `${percents[index] ?? 0}%`;
    });
  }

  private setPackType(type: NamePackType) {
    this.selectedPackType = type;
    this.biomeMode = false;
    this.updateTypeButtons();
  }


  /** The chosen base: a built-in id, or a user pack's path. */
  private biomeBase(): Biome {
    const value = this.biomeBaseSelect?.value ?? "temperate";
    // The real built-ins and the packs by path, never an override: a pack that replaces a built-in is based on the real one.
    return BUILT_IN_BIOMES.find(value) ?? this.parent.customBiomesCache().find((b) => b.custom?.path === value) ?? BIOMES[0];
  }

  /** The base as editable text: its sections, without frontmatter or guide. */
  private biomeBody(b: Biome): string {
    const text = biomeToText(b);
    return text.slice(text.indexOf("\n## ") + 1);
  }

  /**
   * Wizard retirement brief §5.3: a name that matches a built-in biome replaces it, so "Start from"
   * becomes that built-in (unless the user has already chosen one) and a line under the name says so.
   */
  private onBiomeNameInput() {
    void this.updateBiomeProblem();
    const builtIn = this.biomeMode ? builtInForPackName(this.packNameInput?.value ?? "") : undefined;
    this.biomeReplacesEl?.toggle(!!builtIn);
    if (!builtIn) return;
    this.biomeReplacesEl?.setText(`Replaces the built-in ${builtIn.label} biome wherever it's used.`);
    const select = this.biomeBaseSelect;
    if (!select || this.biomeBaseChosen || this.biomeEditing) return;
    select.value = builtIn.id;
    this.refillBiome();
  }

  /** §2, §2.1: whether the biome's phrase is already another biome's label or phrase (a replacement may keep its built-in's). */
  private biomePhraseProblem(name: string, custom: readonly Biome[]): string | undefined {
    const catalogue = biomeCatalogue(custom);
    const replaces = builtInForPackName(name);
    const typed = this.biomePhraseInput?.value.trim();
    // Left empty, a new pack's phrase is "the {name}" (a replacement inherits the built-in's).
    const phrase = typed || (replaces || !name ? undefined : /^the\b/i.test(name) ? name : `the ${name.toLowerCase()}`);
    return phraseProblem(phrase, [...catalogue.all, ...catalogue.space], { editingPath: this.biomeEditing, replaces });
  }

  /** Shows the name or phrase problem as the user types, alongside the "Replaces the built-in" line. */
  private async updateBiomeProblem() {
    const el = this.biomeProblemEl;
    if (!el) return;
    if (!this.biomeMode) {
      el.hide();
      return;
    }
    const custom = await this.parent.loadCustomBiomes();
    const name = this.packNameInput?.value.trim() ?? "";
    const problem = (name ? this.parent.nameProblemNow(name, this.biomeEditing) : undefined) ?? this.biomePhraseProblem(name, custom);
    el.toggle(!!problem);
    el.setText(problem ?? "");
  }

  /** Land brief §9.4: fills the base choices, and loads an existing pack of the same name merged. */
  private async enterBiomeMode() {
    this.biomeBaseChosen = false;
    const custom = await this.parent.loadCustomBiomes();
    const select = this.biomeBaseSelect;
    if (!select) return;
    select.empty();
    // Stellar brief §5.1: a pack may copy a space biome; it inherits its scale.
    for (const item of startFromItems(custom)) select.createEl("option", { text: item.label, value: item.id });
    const name = this.packNameInput?.value.trim().toLowerCase();
    // A pack that replaces a built-in carries that built-in's label, so it is also found by its file name.
    const existing = custom.find((b) => b.label.toLowerCase() === name || b.custom?.path.replace(/^.*\//, "").replace(/\.md$/i, "").toLowerCase() === name);
    this.biomeEditing = existing?.custom?.path;
    if (existing) {
      select.value = existing.custom!.base;
      if (!select.value) select.value = "temperate";
      if (this.biomePhraseInput) this.biomePhraseInput.value = existing.phrase;
      const body = `${existing.guide}\n\n${this.biomeBody(existing)}`;
      if (this.inputEl) this.inputEl.value = this.biomeFilled = body;
      return;
    }
    select.value = "temperate";
    this.refillBiome();
    this.onBiomeNameInput();
  }

  /** Refills the textarea from the base, unless it has been edited since it was last filled. */
  private refillBiome() {
    const base = this.biomeBase();
    if (this.biomePhraseInput) this.biomePhraseInput.placeholder = `the ${(this.packNameInput?.value.trim() || base.label).toLowerCase()}`;
    if (!this.inputEl) return;
    if (this.inputEl.value.trim() && this.inputEl.value !== this.biomeFilled) {
      this.parent.setStatus("Your edits are kept; sections you haven't changed come from the new base.");
      return;
    }
    this.inputEl.value = this.biomeFilled = this.biomeBody(base);
  }

  /** Land brief §9.4: saves only the sections that differ from the base, with the guide text. */
  private async saveBiome(packName: string) {
    const base = this.biomeBase();
    const basedOn = base.custom ? `[[${base.label}]]` : base.id;
    const phrase = this.biomePhraseInput?.value.trim();
    const front = ["---", "type: biome", `packName: ${packName}`, "setting: ", `based-on: "${basedOn}"`, ...(phrase ? [`phrase: ${phrase}`] : []), "---"].join("\n");
    const { text, own } = diffAgainstBase(`${front}\n\n${this.inputEl?.value ?? ""}`, base);
    let folderPath = this.parent.getFolderPath();
    if (!folderPath) {
      const folder = await this.parent.promptForFolderSelection();
      if (!folder) return;
      folderPath = folder.path;
    }
    const custom = await this.parent.loadCustomBiomes();
    const phraseClash = this.biomePhraseProblem(packName, custom);
    if (phraseClash) {
      this.parent.setStatus(phraseClash);
      return;
    }
    const path = this.biomeEditing ?? normalizePath(`${folderPath}/${sanitizePackNameForFilename(packName)}.md`);
    try {
      const existing = this.app.vault.getFileByPath(path);
      // A biome is only ever written over the note being edited, never another.
      if (existing instanceof TFile && path !== this.biomeEditing) {
        this.parent.setStatus(`There's already a note called “${packName}” in the names folder – choose another name.`);
        return;
      }
      if (existing instanceof TFile) await this.app.vault.modify(existing, text);
      else await this.app.vault.create(path, text);
    } catch {
      this.parent.setStatus(`Failed to save the biome to ${path}.`);
      return;
    }
    await this.parent.loadCustomBiomes();
    const mine = this.parent.biomeProblems.filter((p) => p.startsWith(`${packName}:`) || p.includes(`“${packName}”`));
    const pack = parseBiomePackContent(text);
    const empty = pack.sections.filter((s) => s.words.length === 0 && s.packs.length === 0).map((s) => `“${s.heading}” is empty.`);
    this.parent.setStatus([`Saved: ${own} sections of your own; the rest comes from ${base.label}.`, ...empty, ...mine].join(" "));
    const replaces = builtInForPackName(packName);
    new Notice(`nameForge: biome “${packName}” saved${replaces ? ` – replaces the built-in ${replaces.label} biome` : ""}.`);
    this.close();
  }

  private updateTypeButtons() {
    const isBiome = this.biomeMode;
    const other = isBiome;
    this.biomeButton?.classList.toggle("is-active", isBiome);
    this.biomeButton?.setAttribute("aria-pressed", String(isBiome));
    this.biomeRowEl?.toggle(isBiome);
    const isBreakdown = !other && this.selectedPackType === "breakdownPack";
    const isList = !other && this.selectedPackType === "listPack";
    const isCompound = !other && this.selectedPackType === "compoundPack";
    const isPlace = !other && this.selectedPackType === "placePack";
    const isMix = !other && this.selectedPackType === "mixPack";
    // The templates pane: only for pack types that have templates (not Mix or Biome).
    const templateType = other ? undefined : templateTypeFor(this.selectedPackType);
    // Pack types without templates keep the button, greyed out and unclickable.
    if (this.templatesButton) this.templatesButton.disabled = !templateType;
    const showTemplates = this.templatesOpen && !!templateType;
    this.templatesButton?.toggleClass("is-active", showTemplates);
    this.templatesButton?.setAttribute("aria-pressed", String(showTemplates));
    this.stageEl?.toggleClass("is-templates-open", showTemplates);
    this.templatesPaneEl?.toggle(showTemplates);
    if (showTemplates && templateType) void this.renderTemplatesPane(templateType);
    this.breakdownButton?.classList.toggle("is-active", isBreakdown);
    this.listButton?.classList.toggle("is-active", isList);
    this.compoundButton?.classList.toggle("is-active", isCompound);
    this.placeButton?.classList.toggle("is-active", isPlace);
    this.mixButton?.classList.toggle("is-active", isMix);
    this.breakdownButton?.setAttribute("aria-pressed", String(isBreakdown));
    this.listButton?.setAttribute("aria-pressed", String(isList));
    this.compoundButton?.setAttribute("aria-pressed", String(isCompound));
    this.placeButton?.setAttribute("aria-pressed", String(isPlace));
    this.mixButton?.setAttribute("aria-pressed", String(isMix));

    const placeCompound = isPlace && this.placeGenerator === "compound";
    const pane = placeCompound ? undefined : isBiome ? "biome" : this.textPaneFor(this.selectedPackType);
    this.inputEl = pane ? this.textPanes[pane] ?? null : null;
    for (const el of Object.values(this.textPanes)) el.toggle(el === this.inputEl);
    this.compoundSectionEl?.toggle(isCompound);
    this.placeSectionEl?.toggle(isPlace);
    this.placeCompoundEl?.toggle(placeCompound);
    this.mixSectionEl?.toggle(isMix);
  }

  /** Lists the built-in templates, then the user's own, for the pack type's kind of template. */
  private async renderTemplatesPane(type: TemplateType) {
    const pane = this.templatesPaneEl;
    if (!pane) return;
    const kinds: NamePackType[] = type === "people" ? ["breakdownPack", "listPack"] : type === "people-compound" ? ["compoundPack"] : ["placePack"];
    // Place generators brief §0.1: compound place packs take the user's compound place templates
    // only; breakdown and list take the built-in and the user's other place templates.
    const placeCompound = type === "place" && this.placeGenerator === "compound";
    const own = (await this.parent.listTemplates(kinds)).filter((t) => type !== "place" || !!t.parts === placeCompound);
    pane.empty();
    const entries: TemplateEntry[] = [
      ...(placeCompound ? [] : builtinTemplates(type)).map((t) => ({ name: t.name, parts: t.parts, partTexts: templatePartTexts(t), text: templateText(t), count: templateNameCount(t) })),
      ...own,
    ];
    if (entries.length === 0) pane.createDiv({ cls: "nameforge-editor-modal__templates-empty", text: "No templates of this type" });
    for (const entry of entries) {
      const row = pane.createEl("button", { cls: "nameforge-editor-modal__template-item", attr: { type: "button" } });
      row.createSpan({ cls: "nameforge-editor-modal__template-name", text: entry.name });
      const count = entry.parts ? `${entry.parts.length} parts` : `${entry.count ?? entry.names?.length ?? 0} names`;
      row.createSpan({ cls: "nameforge-editor-modal__template-count", text: count });
      row.addEventListener("click", () => void this.useTemplate(entry));
    }
  }

  /** Fills the box (or the compound parts) from a template, asking first if there is text to replace. */
  private async useTemplate(entry: TemplateEntry) {
    if (entry.parts) {
      const editor = this.selectedPackType === "placePack" ? this.placeCompound : this.peopleCompound;
      if (!editor) return;
      const parts = entry.parts.slice(0, 3);
      if (editor.hasText(parts.length) && !(await confirmReplace(this.app, "Replace what's in the parts?"))) return;
      // §5.3: a pack's titles come into the boxes with its names; part 1 opens with the `# Name` line.
      editor.fill(parts.map((part, i) => `${i === 0 ? `# ${entry.name}\n\n` : ""}${entry.partTexts?.[i] ?? part.join("\n")}`));
      return;
    }
    const box = this.inputEl;
    if (!box) return;
    if (box.value.trim() && !(await confirmReplace(this.app, "Replace what's in the box?"))) return;
    // The template's name comes in as the `# Name` line, so it names the pack when saved.
    box.value = `# ${entry.name}\n\n${entry.text ?? (entry.names ?? []).join("\n")}`;
    // Place generators brief §4.4: a place template sets the sentence from its generator.
    if (this.selectedPackType === "placePack" && entry.placeGenerator && entry.placeGenerator !== "compound") this.setPlaceGenerator(entry.placeGenerator);
  }

  /** The text box a pack type writes in; compound and mix have their own sections instead. */
  private textPaneFor(type: NamePackType): TextPane | undefined {
    return type === "breakdownPack" || type === "listPack" || type === "placePack" ? type : undefined;
  }

  private async saveNames() {
    const boxName = this.packNameInput?.value?.trim();
    const templateOf = undefined;
    if (this.biomeMode) {
      const name = await this.parent.checkNewName(boxName, this.biomeEditing);
      if (name) await this.saveBiome(name);
      return;
    }

    // Compound brief §5.3, Place generators brief §4.4: people compound packs and compound place packs.
    const placeCompound = this.selectedPackType === "placePack" && this.placeGenerator === "compound";
    const compoundEditor = placeCompound ? this.placeCompound : this.selectedPackType === "compoundPack" ? this.peopleCompound : null;
    // A `# Name` line in the pasted text names the pack and wins over the Pack Name box.
    const pastedName =
      this.selectedPackType === "mixPack" ? undefined : compoundEditor ? compoundEditor.packName() : packNameFromBody(this.inputEl?.value ?? "");
    // A pack always needs a real name: nothing stands in for an empty one, and "nameForge" is reserved.
    const packName = await this.parent.checkNewName(pastedName || boxName);
    if (!packName) return;
    if (compoundEditor) {
      const values = compoundEditor.values();
      const parts = values.parts;

      if (!templateOf && parts.some((part) => part.names.length === 0)) {
        this.parent.setStatus("No names to save. Enter at least one name for each part.");
        return;
      }

      this.parent.plugin.settings.packName = packName;
      this.parent.currentPackType = placeCompound ? "placePack" : "compoundPack";
      await this.parent.plugin.saveSettings();

      let folderPath = this.parent.getFolderPath();
      if (!folderPath) {
        const folder = await this.parent.promptForFolderSelection();
        if (!folder) {
          return;
        }
        folderPath = folder.path;
      }

      this.parent.plugin.settings.folderPath = folderPath;
      this.parent.plugin.settings.folderPath = folderPath;
      const fileName = sanitizePackNameForFilename(packName);
      this.parent.plugin.settings.namesFilePath = normalizePath(`${folderPath}/${fileName}.md`);
      await this.parent.plugin.saveSettings();

      await this.parent.saveCompoundToConfiguredFile(parts, values.generator, values.joining, templateOf, {
        partUse: values.partUse,
        partGenerators: values.partGenerators,
        place: placeCompound,
      });
      this.close();
      return;
    }

    if (this.selectedPackType === "mixPack") {
      const sources = this.mixSources
        .map((source) => ({
          packName: source.packName.trim(),
          weight: source.weight > 0 ? source.weight : 1,
        }))
        .filter((source) => source.packName.length > 0);
      const unique = new Set(sources.map((source) => source.packName));
      if (!templateOf && (sources.length < 2 || unique.size < 2)) {
        this.parent.setStatus("A mix pack needs at least two different source packs.");
        return;
      }

      this.parent.plugin.settings.packName = packName;
      this.parent.currentPackType = "mixPack";
      await this.parent.plugin.saveSettings();

      let folderPath = this.parent.getFolderPath();
      if (!folderPath) {
        const folder = await this.parent.promptForFolderSelection();
        if (!folder) {
          return;
        }
        folderPath = folder.path;
      }

      this.parent.plugin.settings.folderPath = folderPath;
      const fileName = sanitizePackNameForFilename(packName);
      this.parent.plugin.settings.namesFilePath = normalizePath(`${folderPath}/${fileName}.md`);
      await this.parent.plugin.saveSettings();

      await this.parent.saveMixToConfiguredFile(sources, templateOf);
      this.close();
      return;
    }

    const namesText = this.inputEl?.value || "";
    if (!namesText.trim() && !templateOf) {
      this.parent.setStatus("No names to save. Enter at least one name.");
      return;
    }

    this.parent.plugin.settings.packName = packName;
    this.parent.currentPackType = this.selectedPackType;
    await this.parent.plugin.saveSettings();

    let folderPath = this.parent.getFolderPath();
    if (!folderPath) {
      const folder = await this.parent.promptForFolderSelection();
      if (!folder) {
        return;
      }
      folderPath = folder.path;
    }

    this.parent.plugin.settings.folderPath = folderPath;
    this.parent.plugin.settings.folderPath = folderPath;
    const fileName = sanitizePackNameForFilename(packName);
    this.parent.plugin.settings.namesFilePath = normalizePath(`${folderPath}/${fileName}.md`);
    await this.parent.plugin.saveSettings();

    await this.parent.saveToConfiguredFile(namesText, templateOf, this.selectedPackType === "placePack" ? this.placeGenerator : undefined);
    this.close();
  }
}