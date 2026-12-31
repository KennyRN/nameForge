// The markov generator: names from the user's own packs, recipes and presets, or from the built-in examples.

import type { Biome } from "../../biomes";
import { extractNamesFromMarkdown, generateCompoundNamesDetailed, generateMixNamesDetailed, ListGenerator, MarkovModel, mulberry32, PlaceNameModel } from "../../markov";
import { generatePlaceNamesSteps, type NameGenerateResult } from "../../names/engine";
import { isCompoundPack, type NamesFileData, parseNamesFileContent, resolveMixSources } from "../../nameParser";
import { compoundPartData, compoundPartsFor, compoundSettings, generateCompoundTitled } from "../../packs/compound";
import { generateLabelledNames } from "../../packs/labelled";
import { placeBuildOptions } from "../../packs/placeParts";
import { breakdownSettingsFor, emptyListNotice, labelledLists, type SectionOption, selectSectionNames, smallListNotice } from "../../packs/sections";
import { isModulePresetContent } from "../../presets";
import { examplePacks } from "../../templates";
import { defineModule, freshSeed, type Outcome, stopped } from "../define";
import type { NoteFolder } from "../folder";
import { targetNames, targetReason } from "../packTargets";
import { type PickerEntry, pickerEntries } from "../picker";
import { isRecipeContent } from "../recipeRunner";
import type { CoreEnv, GeneratedItem, GenerateRequest, GenerateResult, ModuleContext, NoteRef } from "../types";

export interface PacksState {
  /** The pack chosen; undefined is the first offered. */
  pack: string | undefined;
  /** Which of the pack's lists, by its place in the menu. */
  section: number;
  /** Whether whole-pack names show the list each came from. */
  tags: boolean;
}

/** The entry a state means, among what the picker offers now. */
export const pickedPack = (state: PacksState, ctx: ModuleContext): PickerEntry | undefined => (state.pack === undefined ? ctx.picker?.[0] : ctx.picker?.find((e) => e.path === state.pack));

const NOTHING = { message: "Select a pack with names to generate from.", notice: "No names available to generate from." };
const none = (message = NOTHING.message, notice = NOTHING.notice): Outcome => ({ seed: 0, items: [], history: "", notices: [notice], message });
const items = (names: readonly string[], tags?: readonly (string | undefined)[]): GeneratedItem[] => names.map((text, i) => ({ text, hasPlaceholder: false, etymology: "", ...(tags?.[i] ? { tag: tags[i] } : {}) }));

/** A recipe note's names. */
async function runRecipe(note: NoteRef, request: GenerateRequest, folder: NoteFolder): Promise<Outcome> {
  const catalogue = await folder.readyCatalogue();
  const runner = await folder.runner({ targetReason, targetNames }, catalogue);
  const loaded = await runner.loadRecipe(note);
  if (loaded.error) return stopped(loaded.error);
  const { recipe } = loaded;
  const slots = await runner.resolveSlots(recipe, note.path);
  // Land brief §4.1: a linked biome is resolved here, since the engine reads no notes.
  let biome: Biome | undefined;
  if (recipe.shape.biome?.startsWith("[[")) {
    const path = await folder.linkedBiome(recipe.shape.biome, note.path);
    const found = (await folder.biomes()).biomes.find((b) => b.custom?.path === path);
    biome = found && (await runner.withPackDraws(found, note.path));
  }
  await request.pause?.(0, request.count);
  let result: NameGenerateResult;
  try {
    const adapt = await runner.resolveTakeover(recipe, note.path);
    const steps = generatePlaceNamesSteps({ recipe, slots, count: request.count, seed: request.seed, adapt, biome, catalogue });
    for (let done = 1; ; done++) {
      const next = steps.next();
      if (next.done) {
        result = next.value;
        break;
      }
      await request.pause?.(done, request.count);
    }
  } catch (error) {
    return none("No names generated.", error instanceof Error ? error.message : "Couldn't generate names from this recipe.");
  }
  return { seed: result.seed, items: result.names, history: note.basename, etymology: recipe.render.etymology, notices: [...loaded.problems, ...result.notices, ...runner.getNotices()] };
}

/** A compound pack: a chosen title resolves the parts; the whole pack with tags picks a title for each name; without, every part's names are used. */
function runCompound(parsed: NamesFileData, choice: SectionOption | undefined, tagged: boolean, request: GenerateRequest): Omit<Outcome, "history"> {
  const data = compoundPartData(parsed);
  const options = {
    count: request.count,
    ...compoundSettings(parsed),
    ...(parsed.packType === "placePack" ? { breakdownModel: "place" as const, placeOptions: placeBuildOptions(parsed) } : {}),
    faithfulness: request.faithfulness,
    strictness: request.strictness,
    seed: request.seed,
  };
  if (choice?.whole && tagged) {
    const { names, seed, loosened } = generateCompoundTitled(data, options);
    return { seed, items: items(names.map((n) => n.name), names.map((n) => n.tag)), notices: loosened.map((l) => smallListNotice(`Part ${l.part} “${l.title}”`, l.count)) };
  }
  const title = choice && !choice.whole ? choice.label : undefined;
  const parts = compoundPartsFor(data, title);
  const { names, seed, loosened } = generateCompoundNamesDetailed(parts, options);
  return { seed, items: items(names), notices: (loosened ?? []).map((i) => smallListNotice(`Part ${i + 1}${title ? ` “${title}”` : ""}`, parts[i].length)) };
}

/** A list, breakdown or place pack's names, from the whole pack or one of its lists. */
function runNames(parsed: NamesFileData, choice: SectionOption | undefined, tagged: boolean, request: GenerateRequest): Omit<Outcome, "history"> {
  const { count, faithfulness, strictness } = request;
  const place = parsed.packType === "placePack";
  const list = parsed.packType === "listPack" || (place && parsed.placeGenerator === "list");
  if (choice?.whole && tagged && parsed.sectioned) {
    const { names, seed, small } = generateLabelledNames(labelledLists(parsed.sectioned), {
      generator: list ? "list" : place ? "place" : "breakdown",
      placeOptions: placeBuildOptions(parsed),
      count,
      faithfulness,
      strictness,
      seed: request.seed,
    });
    return { seed, items: items(names.map((n) => n.name), names.map((n) => n.tag)), notices: small.map((l) => smallListNotice(l.tag ?? "untitled", l.count)) };
  }
  // §10: a chosen list narrows the names; a short one is used as it is, loosened, with a notice.
  const picked = choice && !choice.whole && parsed.sectioned ? selectSectionNames(parsed.sectioned, choice.request) : undefined;
  const notices = picked ? [...picked.notices] : [];
  const names = extractNamesFromMarkdown((picked?.names ?? parsed.names).join("\n"));
  const seed = request.seed ?? freshSeed();
  if (names.length === 0) return picked && picked.used !== "the whole pack" ? none(emptyListNotice(picked.used), emptyListNotice(picked.used)) : none();
  let loosened: ReturnType<typeof breakdownSettingsFor> | undefined;
  if (picked && !list) {
    const settings = breakdownSettingsFor(picked.names.length, strictness);
    if (settings.allowSourceCopies) {
      loosened = settings;
      notices.push(smallListNotice(picked.used, picked.names.length));
    }
  }
  if (list) {
    const generator = new ListGenerator();
    generator.train(names);
    return { seed, items: items(generator.generateMultiple(count, mulberry32(seed))), notices };
  }
  const model = place ? PlaceNameModel.build(names, placeBuildOptions(parsed)) : MarkovModel.build(names);
  const result = model.generateDetailed({ count, faithfulness, strictness, ...loosened, seed });
  if (result.names.length === 0) return picked && picked.used !== "the whole pack" ? none(emptyListNotice(picked.used), emptyListNotice(picked.used)) : none();
  return { seed: result.seed, items: items(result.names), notices };
}

/** `runPreset` runs a module preset through its module, and gives the whole result. */
export const packNames = (env: CoreEnv, runPreset: (note: NoteRef, request: GenerateRequest) => Promise<GenerateResult>) => defineModule<PacksState>(env, {
  id: "markov",
  kind: "packs",
  defaultState: () => ({ pack: undefined, section: 0, tags: true }),
  prepare: async (ctx) => {
    const picker = await pickerEntries(ctx.folder, env);
    return { ...ctx, picker };
  },
  sentence: (state, ctx) => {
    const pack = pickedPack(state, ctx);
    const choice = pack?.sections[state.section];
    if (!pack || !choice) return [[]];
    const lead = [
      "Use the ",
      { field: "section", text: choice.label, title: "The list to draw names from", choices: pack.sections.map((c, i) => ({ id: String(i), label: c.label })), current: String(state.section) },
      " names",
    ];
    if (!choice.whole || !pack.tags) return [lead];
    const { name, tag } = pack.sample;
    const shown = state.tags ? "showing" : "hiding";
    return [[
      ...lead,
      ", ",
      { field: "tags", text: shown, title: "Show which list each name came from", choices: ["showing", "hiding"].map((id) => ({ id, label: id })), current: shown },
      ` each name's list (${state.tags ? `${name} · ${tag}` : name})`,
    ]];
  },
  sentenceText: (state, ctx) => {
    const pack = pickedPack(state, ctx);
    const choice = pack?.sections[state.section];
    return pack ? `${pack.label}${choice ? `, ${choice.label}` : ""}` : "";
  },
  choose: (state, field, id, ctx) => {
    if (field === "pack") return { pack: id, section: 0, tags: true };
    if (field === "tags") return { ...state, tags: id !== "hiding" };
    if (field !== "section") return state;
    const section = Number(id ?? 0);
    return { ...state, section, ...(pickedPack(state, ctx)?.sections[section]?.whole ? { tags: true } : {}) };
  },
  async run(state, request, folder) {
    const picker = await pickerEntries(folder, env);
    const entry = state.pack === undefined ? picker[0] : picker.find((e) => e.path === state.pack);
    if (!entry) return stopped(`Pack not found at ${state.pack}.`);
    const note = entry.example ? undefined : (await folder.notes()).find((n) => n.path === entry.path);
    const content = note ? await folder.read(note) : examplePacks().find((e) => e.path === entry.path)?.content;
    if (content === null || content === undefined) return stopped(`Failed to load pack ${entry.path}.`);
    if (note && isRecipeContent(content)) return runRecipe(note, request, folder);
    if (note && isModulePresetContent(content)) return runPreset(note, request);
    const { parsed, error } = await folder.withTemplate(entry.path, parseNamesFileContent(content));
    const choice = entry.sections[state.section];
    if (parsed.packType === "mixPack") {
      if (error) return none(error, error);
      const resolved = resolveMixSources(entry.path, parsed, await folder.packIndex(), undefined, choice && !choice.whole ? choice.request : undefined);
      if (resolved.error) return none(resolved.error, resolved.error);
      const result = generateMixNamesDetailed(resolved.sources, {
        placeOptions: resolved.placeParts && placeBuildOptions(resolved.placeParts),
        count: request.count,
        faithfulness: request.faithfulness,
        strictness: request.strictness,
        seed: request.seed,
      });
      if (result.names.length === 0) return none(NOTHING.message, "No names available to generate from the mix sources.");
      return { seed: result.seed, items: items(result.names), history: parsed.packName || entry.label, notices: [] };
    }
    if (error) return stopped(error);
    const out = isCompoundPack(parsed) ? runCompound(parsed, choice, state.tags, request) : runNames(parsed, choice, state.tags && entry.tags, request);
    if (out.items.length === 0) return { ...(out.message ? out : none()), history: "" };
    return { ...out, history: parsed.packName || entry.label };
  },
});
