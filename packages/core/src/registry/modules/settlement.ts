// Settlement names (urban brief §3): a size, then a native culture's place names or an incoming people's, run through their engines.

import { biomeInline } from "../../biomes";
import { COLONIAL_TRADITIONS, type ColonialPart, colonialContexts, colonialHistoryLabel } from "../../colonialShapes";
import { regionPhrase } from "../../colonialSentence";
import { CONTEXT_PHRASES, traditionLabel } from "../../colonialWording";
import { mixClauseFor } from "../../mixClause";
import { chooseMix, dialsOf, extrasSegments, type MixState } from "../../mixSentence";
import { settlementPresetRecipe, sourcesOfRecipeSlots, withPresetSources } from "../../names/placeRun";
import { britishPlaceNamesRecipe, colonialPlaceNamesRecipe, type RecipePartial, recipeToFrontmatter } from "../../names/recipe";
import { fillPlan, freshSlotSources, ownNamesSuffix, slotPartOf, type SlotPart, type SlotSources } from "../../names/slotSentence";
import { PLACE_SHAPE_REGIONS } from "../../placeShapes";
import { SETTLEMENT_NAMES_HISTORY_NAME, WORLD_PLACE_NAMES_HISTORY_NAME } from "../../sections";
import { SETTLEMENT_SIZES, sizeLabel, type SizeKey } from "../../settlement/data";
import { fillSettlementNames, generateSettlementNames, type SettlementNamesOptions, type SettlementSetting } from "../../settlement/names";
import { SETTLEMENT_SETTINGS, settingLabel, settlementSentenceText, sizeChoices } from "../../settlement/sentence";
import { offeredExtras } from "../../tableData";
import { worldHistoryLabel } from "../../world/engine";
import { defineModule, stopped, tryLand } from "../define";
import { biomeInPreset, landHistorySuffix } from "../land";
import { isRecipeContent, parseRecipeContent } from "../recipeRunner";
import type { CoreEnv, ModuleContext } from "../types";
import { BRITISH, chooseIncomers, chooseNative, chooseSlot, cultureChoices, freshIncomers, incomerClauses, type IncomerChoices, linkedLand, nativeClauses, nativeLand, type NativeChoices, resolveSources, slotClauses, splitBiome, withRegion } from "./placeClauses";

export interface SettlementState extends NativeChoices, MixState {
  size: SizeKey;
  setting: SettlementSetting;
  incomers: Record<ColonialPart, IncomerChoices>;
  slots: Record<SettlementSetting, SlotSources>;
}

/** The incoming people's part, or undefined for native names. */
const partOf = (s: SettlementState): ColonialPart | undefined => (s.setting === "native" ? undefined : s.setting === "new-lands" ? "2" : "2a");
/** The slots a setting offers. The world cultures don't run through the names engine's. */
const slotsOf = (s: SettlementState): SlotPart | undefined => {
  const part = partOf(s);
  return part ? slotPartOf(part) : s.culture === BRITISH ? "organic" : undefined;
};
const MIX_FIELDS = ["mix", "mixAll", "mixStyle", "mixPeople", "mixHoly", "mixLand", "extra1", "extra2"];

const presetSetup = (s: SettlementState, ctx: ModuleContext) => {
  const part = partOf(s);
  const incomers = part && s.incomers[part];
  const land = incomers ? incomers.land : nativeLand(s);
  const found = ctx.catalogue.find(land.biome);
  return { part, found, land, tradition: incomers?.tradition, context: incomers?.context, aliens: !!incomers && !!found?.space && incomers.aliens };
};

export const settlementNames = (env: CoreEnv) => {
  const module = defineModule<SettlementState>(env, {
    id: "settlementNames",
    defaultState: () => ({
      size: "any",
      setting: "native",
      culture: BRITISH,
      eras: {},
      region: undefined,
      lands: {},
      incomers: { "2": freshIncomers("2"), "2a": freshIncomers("2a") },
      slots: { native: freshSlotSources("real"), "new-lands": freshSlotSources("real"), "settled-lands": freshSlotSources("real") },
    }),
    sentence: (s, ctx) => {
      const sizes = sizeChoices();
      const cultures = cultureChoices();
      const part = partOf(s);
      const culture = part ? cultures[0] : (cultures.find((c) => c.id === s.culture) ?? cultures[0]);
      const slotPart = slotsOf(s);
      const slots = slotPart ? slotClauses(slotPart, s.slots[s.setting], ctx, true) : { closing: [], second: [] };
      const mix = [
        ...extrasSegments({ extras: s.extras }, offeredExtras("settlement")),
        ", ",
        ...mixClauseFor({ culture: s.culture, mixed: s.mixed, dials: s.dials }, { text: culture.label, choices: cultures.map((c) => ({ id: c.id, label: c.label })) }, ctx.catalogue),
      ];
      const first = [
        { field: "size", text: (sizes.find((c) => c.id === s.size) ?? sizes[0]).label, title: "Size: steers the names towards a hamlet, village, town, city or great city", choices: sizes, current: s.size },
        " names, ",
        { field: "setting", text: settingLabel(s.setting), title: "Setting: native place names, exploration into new lands, or expansion into settled lands", choices: SETTLEMENT_SETTINGS, current: s.setting },
        ": ",
        ...(part
          ? [...incomerClauses(s.incomers[part], part, ctx), ...mix]
          : [{ field: "culture", text: culture.label, title: "Culture", choices: cultures, current: s.culture }, ...mix, ...nativeClauses(s, "", ctx)]),
        ...slots.closing,
      ];
      return [first, ...slots.second];
    },
    choose: (s, field, id, ctx) => {
      if (field === "size") return { ...s, size: (id as SizeKey | undefined) ?? "any" };
      if (field === "setting") return { ...s, setting: (id as SettlementSetting | undefined) ?? "native" };
      if (field === "culture") return { ...s, culture: id ?? BRITISH };
      if (MIX_FIELDS.includes(field)) return chooseMix(s, field as Parameters<typeof chooseMix>[1], id);
      const slotPart = slotsOf(s);
      const sources = slotPart && chooseSlot(slotPart, s.slots[s.setting], field, id);
      if (sources) return { ...s, slots: { ...s.slots, [s.setting]: sources } };
      const part = partOf(s);
      if (!part) return chooseNative(s, field, id, ctx) ?? s;
      const next = chooseIncomers(s.incomers[part], field, id, ctx);
      return next ? { ...s, incomers: { ...s.incomers, [part]: next } } : s;
    },
    sentenceText: (s, ctx) => {
      const { found, land, tradition, context, aliens } = presetSetup(s, ctx);
      return `${settlementSentenceText({ size: s.size, setting: s.setting, region: s.region, tradition, context, biome: found && biomeInPreset(found), terrain: land.terrain, aliens }, ctx.biomes)}.`;
    },
    async run(s, request, folder) {
      const catalogue = await folder.readyCatalogue();
      const { biomes } = await folder.biomes();
      const part = partOf(s);
      const slotPart = slotsOf(s);
      const sources = s.slots[s.setting];
      const incomers = part && s.incomers[part];
      const own = slotPart
        ? await resolveSources(folder, slotPart, sources, incomers ? colonialPlaceNamesRecipe(part === "2" ? "new-land" : "established", incomers.tradition, incomers.context) : britishPlaceNamesRecipe(s.region))
        : { slots: {}, notices: [] };
      const land = incomers ? incomers.land : nativeLand(s);
      const found = catalogue.find(land.biome);
      const { id: biome, custom } = splitBiome(found, land);
      const base = {
        ...(dialsOf(s) ? { dials: dialsOf(s) } : {}),
        ...(s.extras?.length ? { extras: s.extras } : {}),
        size: s.size,
        count: request.count,
        seed: request.seed,
        faithfulness: request.faithfulness,
        strictness: request.strictness,
        slots: own.slots,
        catalogue,
        terrain: land.terrain,
      };
      let options: SettlementNamesOptions;
      let tail: string;
      if (incomers) {
        const aliens = !!found?.space && incomers.aliens;
        options = { ...base, setting: s.setting, tradition: incomers.tradition, context: incomers.context, biome, customBiome: custom, aliens };
        tail = colonialHistoryLabel(settingLabel(s.setting), part!, incomers.tradition, incomers.context, biome) + landHistorySuffix(land, biomes, !!custom) + (aliens ? " · alien life" : "");
      } else if (s.culture === BRITISH) {
        options = { ...base, setting: "native", culture: BRITISH, region: s.region, biome, customBiome: custom };
        tail = withRegion("British", s.region) + landHistorySuffix(land, biomes);
      } else {
        const era = s.eras[s.culture];
        // The world engine takes the biome itself, built-in or the user's.
        options = { ...base, setting: "native", culture: s.culture, era, customBiome: (await folder.catalogue()).find(land.biome) };
        tail = worldHistoryLabel(WORLD_PLACE_NAMES_HISTORY_NAME, s.culture, era).slice(WORLD_PLACE_NAMES_HISTORY_NAME.length + 3) + landHistorySuffix(land, biomes);
      }
      const tried = tryLand(() => generateSettlementNames(options));
      if ("stopped" in tried) return stopped(tried.stopped);
      const result = slotPart ? fillSettlementNames(tried.value, options, fillPlan(slotPart, sources)) : tried.value;
      return {
        seed: result.seed,
        items: result.names,
        history: `${SETTLEMENT_NAMES_HISTORY_NAME} · ${sizeLabel(result.size)} · ${tail}${slotPart ? ownNamesSuffix(slotPart, sources) : ""}`,
        notices: [...result.notices, ...own.notices],
      };
    },
    // A settlement names preset is a recipe note, read by `openSettlementRecipe`.
    preset: {
      available: (s) => s.setting !== "native" || s.culture === BRITISH,
      suggestedName: (s, ctx) => {
        const { part, found, tradition, context } = presetSetup(s, ctx);
        const t = COLONIAL_TRADITIONS.find((x) => x.id === (tradition ?? "general"))!;
        const parts = part
          ? [settingLabel(s.setting), traditionLabel(part, t.id, t.label), colonialContexts(part).find((c) => c.id === context)?.label.toLowerCase()]
          : ["British", regionPhrase(s.region), found ? biomeInline(found) : undefined];
        return [sizeLabel(s.size), ...parts].filter(Boolean).join(" · ");
      },
      write: (s, _name, description, ctx) => {
        const { part, found, land, tradition, context, aliens } = presetSetup(s, ctx);
        const recipe = settlementPresetRecipe({ mixed: s.mixed, dials: s.dials, extras: s.extras, size: s.size, part, region: s.region, tradition, context, biome: found && biomeInPreset(found), terrain: land.terrain, aliens, sources: s.slots[s.setting] });
        return `---\n${env.yaml.stringify(recipeToFrontmatter(recipe))}---\n\n${description}\n`;
      },
      read: () => undefined,
      owns: (_parsed, text) => isRecipeContent(text) && !parseRecipeContent(text, undefined, env.yaml).recipe.template,
      packName: () => undefined,
    },
  });
  return module;
};

/** A settlement names preset's choices, over the module's own, and what its sentence can't show. */
export async function openSettlementRecipe(recipe: RecipePartial, from: string, ctx: ModuleContext, current: SettlementState): Promise<{ state: SettlementState; notice?: string }> {
  const shape = recipe.shape ?? {};
  const { mixed: _mixed, dials: _dials, extras: _extras, ...rest } = current;
  const state: SettlementState = {
    ...rest,
    size: SETTLEMENT_SIZES.find((x) => x.key === shape.settlement)?.key ?? "any",
    ...(shape.extras?.length ? { extras: shape.extras } : {}),
    ...(shape.mix ? { mixed: true, ...(shape.dials ? { dials: shape.dials } : {}) } : {}),
  };
  const land = await linkedLand(ctx.folder, { biome: shape.biome && shape.biome !== "unknown" ? shape.biome : undefined, terrain: shape.terrain || "any" }, from);
  if (shape.part === "organic") {
    Object.assign(state, { setting: "native", culture: BRITISH, region: PLACE_SHAPE_REGIONS.some((r) => r.code === shape.region) ? shape.region : undefined, lands: { ...state.lands, [BRITISH]: land } });
  } else {
    const part: ColonialPart = shape.part === "new-land" ? "2" : "2a";
    state.setting = part === "2" ? "new-lands" : "settled-lands";
    const incomers: IncomerChoices = { tradition: shape.tradition && shape.tradition !== "general" ? shape.tradition : undefined, context: shape.context || CONTEXT_PHRASES[part][0][0], aliens: !!shape.aliens, land };
    state.incomers = { ...state.incomers, [part]: incomers };
  }
  const { sources, unsupported } = sourcesOfRecipeSlots(recipe.slots, slotsOf(state)!);
  state.slots = withPresetSources(state.slots, state.setting, sources);
  if (unsupported.length === 0) return { state };
  return { state, notice: `The preset's source for ${unsupported.map((id) => `“${id}”`).join(", ")} can't be shown in the sentence; ${unsupported.length === 1 ? "it stays a placeholder" : "they stay placeholders"}.` };
}
