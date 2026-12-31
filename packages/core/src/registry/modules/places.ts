// The place-name modules: native place names, exploration, expansion and river names. They are retired from the menus, but their presets still run and the settlement and terrain modules use their engines.

import { biomeInline } from "../../biomes";
import { COLONIAL_TRADITIONS, type ColonialPart, colonialHistoryLabel } from "../../colonialShapes";
import { regionPhrase, wizardSentenceText } from "../../colonialSentence";
import { CONTEXT_PHRASES, traditionLabel } from "../../colonialWording";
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
  type PlaceLand,
  type WorldPlaceState,
  worldPresetOf,
} from "../../names/placeRun";
import { freshSlotSources, ownNamesSuffix, slotPartOf, slotSegmentsText, slotSentence, type SlotPart, type SlotSources, usesOwnNames } from "../../names/slotSentence";
import { generateRiverNames, RIVER_SETTINGS, type RiverSetting } from "../../rivers/engine";
import { BRITISH_PLACE_NAMES_HISTORY_NAME, RIVER_NAMES_HISTORY_NAME, SECTION_LABELS, WORLD_PLACE_NAMES_HISTORY_NAME } from "../../sections";
import { TRIBAL_TRADITIONS } from "../../tribes/engine";
import { findCulture, findEra, worldHistoryLabel } from "../../world/engine";
import { defineModule, type Outcome, stopped, tryLand } from "../define";
import type { NoteFolder } from "../folder";
import { biomeInPreset, chooseLand, DEFAULT_LAND, landHistorySuffix } from "../land";
import type { CoreEnv, GenerateRequest, ModuleContext, SentenceLink } from "../types";
import { BRITISH, chooseIncomers, chooseNative, chooseSlot, cultureChoices, freshIncomers, incomerClauses, linkedLand, nativeClauses, nativeLand, nativeLandKey, type NativeChoices, regionLink, resolveSources, slotClauses, splitBiome, withRegion } from "./placeClauses";

/** Native place names' choice of British river names. */
const BRITISH_RIVERS = "british-rivers";

/** What fills the peoples in river names. */
export interface RiverPeoples { mode: "tribal" | "placeholder"; tradition: string }
const DEFAULT_PEOPLES: RiverPeoples = { mode: "tribal", tradition: "general" };

export interface NativePlaceState extends NativeChoices { sources: SlotSources; peoples: RiverPeoples }
export interface RiverState { setting: RiverSetting; region: string | undefined; land: PlaceLand; peoples: RiverPeoples }

const runOptions = async (request: GenerateRequest, folder: NoteFolder) => ({
  catalogue: await folder.readyCatalogue(),
  count: request.count,
  seed: request.seed,
  faithfulness: request.faithfulness,
  strictness: request.strictness,
});

/** The peoples links of river names, which stand outside the sentence. */
const peoplesControls = (peoples: RiverPeoples, traditions: boolean): SentenceLink[] => [
  {
    field: "peoples",
    text: peoples.mode === "tribal" ? "Peoples from tribes and kin groups" : "Peoples as placeholders",
    title: "What fills the peoples in river names",
    choices: [{ id: "tribal", label: "Peoples from tribes and kin groups" }, { id: "placeholder", label: "Peoples as placeholders" }],
    current: peoples.mode,
  },
  ...(traditions
    ? [{ field: "peoplesTradition", text: TRIBAL_TRADITIONS.find((t) => t.key === peoples.tradition)?.label ?? "", title: "Tradition", choices: TRIBAL_TRADITIONS.map((t) => ({ id: t.key, label: t.label })), current: peoples.tradition }]
    : []),
];

function choosePeoples(peoples: RiverPeoples, field: string, id: string | undefined): RiverPeoples | undefined {
  if (field === "peoples") return { ...peoples, mode: id === "placeholder" ? "placeholder" : "tribal" };
  return field === "peoplesTradition" ? { ...peoples, tradition: id ?? "general" } : undefined;
}

async function runRivers(state: RiverState, request: GenerateRequest, folder: NoteFolder): Promise<Outcome> {
  const british = state.setting === "british";
  const options = await runOptions(request, folder);
  const biome = british ? undefined : options.catalogue.find(state.land.biome);
  const result = generateRiverNames({
    ...options,
    setting: state.setting,
    region: british ? state.region : undefined,
    biome: biome?.id,
    peoples: state.peoples.mode,
    peoplesTradition: state.peoples.tradition,
  });
  // The history keeps the brief's short setting names, not the menu's.
  const setting = british ? "British" : RIVER_SETTINGS.find((s) => s.id === state.setting)!.label;
  const label = `${RIVER_NAMES_HISTORY_NAME} · ${setting}${biome ? ` · ${biomeInline(biome)}` : ""}${state.peoples.mode === "placeholder" ? " · peoples as placeholders" : ""}`;
  return {
    seed: result.seed,
    items: result.names.map((n) => ({ text: n.text, hasPlaceholder: n.hasPlaceholder, etymology: "" })),
    history: british ? withRegion(label, state.region) : label,
    notices: [result.notice ?? ""],
  };
}

async function runBritish(state: BritishPlaceState, request: GenerateRequest, folder: NoteFolder): Promise<Outcome> {
  const options = await runOptions(request, folder);
  const biome = options.catalogue.find(state.land.biome);
  const own = await resolveSources(folder, "organic", state.sources, britishRecipe(state, biome));
  const tried = tryLand(() => generateBritishPlace(state, biome, own.slots, options));
  if ("stopped" in tried) return stopped(tried.stopped);
  const { seed, names, notices } = tried.value;
  const { biomes } = await folder.biomes();
  return {
    seed,
    items: names,
    history: withRegion(BRITISH_PLACE_NAMES_HISTORY_NAME, state.region) + landHistorySuffix(state.land, biomes) + ownNamesSuffix("organic", state.sources),
    notices: [...notices, ...own.notices],
  };
}

async function runWorld(state: WorldPlaceState, request: GenerateRequest, folder: NoteFolder): Promise<Outcome> {
  const options = await runOptions(request, folder);
  const result = generateWorldPlace(state, options.catalogue.find(state.land.biome), options);
  return {
    seed: result.seed,
    items: result.names.map((n) => ({ text: n.text, hasPlaceholder: false, etymology: n.etymology })),
    history: worldHistoryLabel(WORLD_PLACE_NAMES_HISTORY_NAME, state.culture, state.era) + landHistorySuffix(state.land, (await folder.biomes()).biomes),
    notices: result.notices,
  };
}

const britishState = (s: NativePlaceState): BritishPlaceState => ({ region: s.region, land: nativeLand(s), sources: s.sources });
const worldState = (s: NativePlaceState): WorldPlaceState => ({ culture: s.culture, era: s.eras[s.culture], land: nativeLand(s) });

/** The second sentence as a preset describes it, after the first. */
const slotWords = (part: SlotPart, sources: SlotSources): string => {
  const second = slotSentence(part, sources);
  return second ? ` ${slotSegmentsText(second)}` : "";
};

function nativeText(state: NativePlaceState, ctx: ModuleContext): string {
  if (state.culture === BRITISH_RIVERS) return `British river names from ${regionPhrase(state.region)}.`;
  const land = nativeLand(state);
  const found = ctx.catalogue.find(land.biome);
  if (state.culture === BRITISH) return `${wizardSentenceText("organic", { region: state.region, biome: found?.id, terrain: land.terrain }, ctx.biomes)}.${slotWords("organic", state.sources)}`;
  const culture = findCulture(state.culture);
  const era = findEra(culture, state.eras[culture.id]);
  return `${culture.label} place names${culture.eras.length > 1 ? ` from the ${era.label} era` : ""}${found ? `, set in ${found.phrase}` : ""}.`;
}

export const nativePlaceNames = (env: CoreEnv) => defineModule<NativePlaceState>(env, {
  id: "placeShapes",
  defaultState: () => ({ culture: BRITISH, eras: {}, region: undefined, lands: {}, sources: freshSlotSources(), peoples: DEFAULT_PEOPLES }),
  sentence: (state, ctx) => {
    const [british, ...world] = cultureChoices();
    const cultures = [british, { id: BRITISH_RIVERS, label: "British river" }, ...world];
    const culture = { field: "culture", text: (cultures.find((c) => c.id === state.culture) ?? british).label, title: "Culture", choices: cultures, current: state.culture };
    if (state.culture === BRITISH_RIVERS) return [[culture, " names from ", regionLink(state.region)]];
    const first = [culture, ...nativeClauses(state, " place names", ctx)];
    // The world cultures don't run through the names engine's slots.
    if (state.culture !== BRITISH) return [first];
    const { closing, second } = slotClauses("organic", state.sources, ctx);
    return [[...first, ...closing], ...second];
  },
  choose: (state, field, id, ctx) => {
    if (field === "culture") return { ...state, culture: id ?? BRITISH };
    const sources = chooseSlot("organic", state.sources, field, id);
    if (sources) return { ...state, sources };
    const peoples = choosePeoples(state.peoples, field, id);
    return peoples ? { ...state, peoples } : (chooseNative(state, field, id, ctx) ?? state);
  },
  sentenceText: nativeText,
  controls: (state) => (state.culture === BRITISH_RIVERS ? peoplesControls(state.peoples, false) : []),
  run: (state, request, folder) => {
    if (state.culture === BRITISH_RIVERS) return runRivers({ setting: "british", region: state.region, land: DEFAULT_LAND, peoples: state.peoples }, request, folder);
    return state.culture === BRITISH ? runBritish(britishState(state), request, folder) : runWorld(worldState(state), request, folder);
  },
  preset: {
    available: (state) => state.culture !== BRITISH_RIVERS,
    suggestedName: (state) => `${state.culture === BRITISH ? "British" : findCulture(state.culture).label} · ${SECTION_LABELS.placeShapes}`,
    fields: (state, ctx) => {
      const biome = biomeInPreset(ctx.catalogue.find(nativeLand(state).biome));
      const { packName: _name, description: _description, ...fields } =
        state.culture === BRITISH
          ? britishPresetOf(britishState(state), { packName: "", description: "", biome })
          : worldPresetOf(worldState(state), findEra(findCulture(state.culture), state.eras[state.culture]).id, { packName: "", description: "", biome });
      return { ...fields };
    },
    async read({ nativePlace }, ctx, path, current) {
      if (!nativePlace) return undefined;
      const read = nativePresetState(nativePlace);
      const next: NativePlaceState = { ...current, culture: nativePlace.placeCulture };
      const from = "british" in read ? read.british : read.world;
      if ("british" in read) Object.assign(next, { region: read.british.region, sources: read.british.sources });
      else if (read.world.era) next.eras = { ...current.eras, [read.world.culture]: read.world.era };
      const key = nativeLandKey(next);
      return key ? { ...next, lands: { ...next.lands, [key]: await linkedLand(ctx.folder, from.land, path) } } : next;
    },
    owns: (parsed) => !!parsed.nativePlace,
    packName: (parsed) => parsed.nativePlace?.packName,
  },
});

/** Exploration ("2") and expansion ("2a"). */
export const incomerPlaceNames = (env: CoreEnv, part: ColonialPart) => {
  const id = part === "2" ? "explorationPlaceShapes" : "empireExpansionPlaceShapes";
  const slotPart = slotPartOf(part);
  return defineModule<ColonialPlaceState>(env, {
    id,
    defaultState: () => ({ ...freshIncomers(part), sources: freshSlotSources() }),
    sentence: (state, ctx) => {
      const { closing, second } = slotClauses(slotPart, state.sources, ctx);
      return [[...incomerClauses(state, part, ctx), ...closing], ...second];
    },
    choose: (state, field, choice, ctx) => {
      const sources = chooseSlot(slotPart, state.sources, field, choice);
      return sources ? { ...state, sources } : (chooseIncomers(state, field, choice, ctx) ?? state);
    },
    sentenceText: (state, ctx) =>
      `${wizardSentenceText(slotPart, { tradition: state.tradition ?? "general", context: state.context, biome: ctx.catalogue.find(state.land.biome)?.id, terrain: state.land.terrain, aliens: state.aliens }, ctx.biomes)}.${slotWords(slotPart, state.sources)}`,
    async run(state, request, folder) {
      const options = await runOptions(request, folder);
      const found = options.catalogue.find(state.land.biome);
      const { id: biome, custom } = splitBiome(found, state.land);
      const own = await resolveSources(folder, slotPart, state.sources, colonialRecipe(part, state, found, custom));
      const tried = tryLand(() => generateColonialPlace(part, state, found, custom, own.slots, options));
      if ("stopped" in tried) return stopped(tried.stopped);
      const { seed, names, notices } = tried.value;
      return {
        seed,
        items: names,
        history:
          colonialHistoryLabel(SECTION_LABELS[id], part, state.tradition, state.context, biome) +
          landHistorySuffix(state.land, (await folder.biomes()).biomes, !!custom) +
          (found?.space && state.aliens ? " · alien life" : "") +
          ownNamesSuffix(slotPart, state.sources),
        // On placeholders these runs have never shown the engine's notices.
        notices: usesOwnNames(slotPart, state.sources) ? [...notices, ...own.notices] : [],
      };
    },
    preset: {
      suggestedName: (state) => {
        const t = COLONIAL_TRADITIONS.find((x) => x.id === (state.tradition ?? "general"))!;
        return `${traditionLabel(part, t.id, t.label)} · ${SECTION_LABELS[id]}`;
      },
      fields: (state, ctx) => {
        const biome = biomeInPreset(ctx.catalogue.find(state.land.biome));
        const { packName: _name, description: _description, ...fields } = colonialPresetOf(part, state, state.context ?? CONTEXT_PHRASES[part][0][0], { packName: "", description: "", biome });
        return { ...fields };
      },
      async read(parsed, ctx, path) {
        const p = part === "2" ? parsed.exploration : parsed.expansion;
        if (!p) return undefined;
        const state = colonialPresetState(p);
        return { ...state, land: await linkedLand(ctx.folder, state.land, path) };
      },
      owns: (parsed) => !!(part === "2" ? parsed.exploration : parsed.expansion),
      packName: (parsed) => (part === "2" ? parsed.exploration : parsed.expansion)?.packName,
    },
  });
};

/** River names has no sentence: its setting, region and land are controls. */
export const riverNames = (env: CoreEnv) => defineModule<RiverState>(env, {
  id: "riverNames",
  defaultState: () => ({ setting: "british", region: undefined, land: DEFAULT_LAND, peoples: DEFAULT_PEOPLES }),
  sentence: () => [[]],
  sentenceText: (state) => (state.setting === "british" ? `British river names from ${regionPhrase(state.region)}` : `River names · ${RIVER_SETTINGS.find((s) => s.id === state.setting)!.label}`),
  controls: (state) => [
    { field: "setting", text: RIVER_SETTINGS.find((s) => s.id === state.setting)!.label, title: "Setting", choices: RIVER_SETTINGS.map((s) => ({ id: s.id, label: s.label })), current: state.setting },
    ...(state.setting === "british" ? [regionLink(state.region)] : []),
    ...peoplesControls(state.peoples, state.setting !== "british"),
  ],
  choose: (state, field, id, ctx) => {
    if (field === "setting") return { ...state, setting: RIVER_SETTINGS.find((s) => s.id === id)?.id ?? "british" };
    if (field === "region") return { ...state, region: id };
    if (field === "terrain" || field === "biome") return { ...state, land: chooseLand(state.land, field, id, ctx) };
    const peoples = choosePeoples(state.peoples, field, id);
    return peoples ? { ...state, peoples } : state;
  },
  run: runRivers,
});
