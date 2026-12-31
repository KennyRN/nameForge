// Recipe packs over the host's notes: reads recipe notes, resolves templates and linked packs, and builds the name drawers the names engine needs.

import type { NoteRef, Yaml } from "./types";
import type { NoteFolder } from "./folder";
import { buildWeightedCorpus, generateCompoundNamesDetailed, MarkovModel, PlaceNameModel } from "../markov";
import {
  applyTemplate,
  isWordListContent,
  mergeWordListWithTemplate,
  type MixPackIndexEntry,
  type NamesFileData,
  parseNamesFileContent,
  parseWordListFileContent,
  resolveMixSources,
  type WordListFileData,
} from "../nameParser";
import type { Biome, BiomeCatalogue } from "../biomes";
import { placeBuildOptions } from "../packs/placeParts";
import { placePackDraw } from "../packs/placeDraw";
import { compoundPartData, compoundPartsFor, compoundSettings, partIsBreakdown } from "../packs/compound";
import { breakdownSettingsFor, selectSectionNames, smallListNotice, type SectionRequest } from "../packs/sections";
import { wordListSection } from "../packs/wordList";
import { NAME_SLOTS, NAME_WORDS, type NativeAdapter, type ResolvedSlot, type ResolvedSource } from "../names/engine";
import { applyRecipeTemplate, type NameMode, readRecipe, type RecipePartial, type RecipeSettings, withDefaults } from "../names/recipe";
import { needsItems, resolveWordListItems, toNameWordEntry } from "../names/wordListSource";
import { PLACE_SHAPE_DATA } from "../placeShapes";
import { COLONIAL_DATA } from "../colonialShapes";
import { once } from "../tableData";
import { type RecipeTakeoverInput, resolveRecipeTakeover } from "../takeover/recipe";
import { activeSlots, type SlotPart, type SlotSources } from "../names/slotSentence";
import { isModulePresetContent, parseModulePreset, readTribalPresetSource, tribalPresetDraw, tribalPresetSlot } from "../presets";

/** The takeover module's target rules, supplied by the modal (the same ones the takeover section uses). */
export type TakeoverTargets = Pick<RecipeTakeoverInput, "targetReason" | "targetNames">;

const FRONTMATTER = /^---\s*\n([\s\S]*?)\n---\s*\n?/;

export function isRecipeContent(content: string): boolean {
  const fm = content.match(FRONTMATTER);
  return !!fm && /^type:\s*["']?recipe["']?\s*$/m.test(fm[1]);
}

/** A recipe file's own settings (no template applied), its body, and any problems reading it. */
export function parseRecipeContent(content: string, catalogue: BiomeCatalogue | undefined, yaml: Yaml): { recipe: RecipePartial; body: string; problems: string[] } {
  const fm = content.match(FRONTMATTER);
  if (!fm) return { recipe: {}, body: content, problems: ["The recipe has no properties."] };
  let raw: unknown;
  try {
    raw = yaml.parse(fm[1]);
  } catch {
    return { recipe: {}, body: content.slice(fm[0].length), problems: ["The recipe's properties aren't valid YAML."] };
  }
  const { recipe, problems } = readRecipe((raw ?? {}) as Record<string, unknown>, catalogue);
  return { recipe, body: content.slice(fm[0].length), problems };
}

/** The slots a recipe's native pack fills when they are unset. */
const NATIVE_PACK_CATEGORIES = ["native-place-name", "native-people-or-tribe"];

/** Labels used to match word-list sections (§9.2), including colonial categories and local generics (§9.3). */
const categoryLabels = once(() => new Map<string, string>([
  ...PLACE_SHAPE_DATA.categories.map((c) => [c.id, c.label] as const),
  ...COLONIAL_DATA.categories.map((c) => [c.id, c.label] as const),
  ["local-settlement-word", "Local settlement word"],
  ["local-market-word", "Local market word"],
]));

export interface LoadedRecipe {
  recipe: RecipeSettings;
  /** The recipe's own settings, before the template. */
  own: RecipePartial;
  /** The template's settings, if the recipe has one. */
  template?: RecipePartial;
  error?: string;
  problems: string[];
}

export class RecipeRunner {
  private readonly notices = new Set<string>();

  constructor(
    private readonly folder: NoteFolder,
    private readonly yaml: Yaml,
    private readonly settings: { faithfulness?: number; strictness?: number },
    private readonly index: MixPackIndexEntry[],
    private readonly targets?: TakeoverTargets,
    /** Wizard retirement brief §5: the biome lookups a recipe's land is read through (a pack's own terrains, an override's). */
    private readonly catalogue?: BiomeCatalogue,
  ) {}

  getNotices(): string[] {
    return [...this.notices];
  }

  private read(file: NoteRef): Promise<string | null> {
    return this.folder.read(file);
  }

  private async resolveLink(target: string, from: string): Promise<NoteRef | null> {
    return (await this.folder.resolve(target, from)) ?? null;
  }

  /** Reads a recipe and applies its template (§7). */
  async loadRecipe(file: NoteRef): Promise<LoadedRecipe> {
    const content = await this.read(file);
    if (content === null) return { recipe: withDefaults({}), own: {}, error: `Couldn't read “${file.basename}”.`, problems: [] };
    const { recipe: own, problems } = parseRecipeContent(content, this.catalogue, this.yaml);
    let template: RecipePartial | undefined;
    if (own.templateOf) {
      const templateFile = await this.resolveLink(own.templateOf, file.path);
      const templateContent = templateFile ? await this.read(templateFile) : null;
      if (templateContent !== null && isRecipeContent(templateContent)) template = parseRecipeContent(templateContent, this.catalogue, this.yaml).recipe;
    }
    const applied = applyRecipeTemplate(own, template, file.basename);
    return { recipe: withDefaults(applied.recipe), own, template, error: applied.error, problems };
  }

  /**
   * Recipe takeover §A2: the recipe's takeover pack, prepared once for this run, as an adopter.
   * Undefined for organic recipes (the setting is ignored) and when none is set; a missing or
   * ineligible pack adds a notice and generation goes ahead as if none were set.
   */
  async resolveTakeover(recipe: RecipeSettings, recipePath: string): Promise<NativeAdapter | undefined> {
    if (!recipe.takeover || recipe.shape.part === "organic" || !this.targets) return undefined;
    const file = await this.resolveLink(recipe.takeover, recipePath);
    const resolved = resolveRecipeTakeover({
      name: recipe.takeover,
      entry: file ? this.index.find((e) => e.path === file.path) : undefined,
      index: this.index,
      ...this.targets,
      faithfulness: this.settings.faithfulness ?? 2,
    });
    if ("notice" in resolved) {
      this.notices.add(resolved.notice);
      return undefined;
    }
    return resolved.adapt;
  }

  /**
   * Wizard retirement brief §3.5: a sentence's slot sources, resolved by the same code a recipe's slots
   * are. Placeholders (and names left on "placeholders") map nothing, so the engine's own defaults
   * apply and the output is unchanged. A missing pack or list falls back to a placeholder with a notice.
   */
  async resolveSlotSources(recipe: RecipeSettings, part: SlotPart, sources: SlotSources, from: string): Promise<Record<string, ResolvedSlot>> {
    const active = activeSlots(part, sources);
    if (Object.keys(active).length === 0) return {};
    return this.resolveSlots({ ...recipe, slots: active }, from);
  }

  /** Resolves every slot setting to engine-ready sources (§6.2). */
  async resolveSlots(recipe: RecipeSettings, recipePath: string): Promise<Record<string, ResolvedSlot>> {
    const out: Record<string, ResolvedSlot> = {};
    for (const [categoryId, slot] of Object.entries(recipe.slots)) {
      if (slot.kind === "tribal") {
        if (!slot.preset) {
          out[categoryId] = { ...slot };
          continue;
        }
        // Presets brief §10.1: a linked tribal preset supplies the settings; missing or not a
        // preset, the slot renders its placeholder, as a missing name pack does.
        const file = await this.resolveLink(slot.preset, recipePath);
        const found = readTribalPresetSource(slot.preset, file ? await this.read(file) : null);
        if ("notice" in found) {
          this.notices.add(found.notice);
          out[categoryId] = { kind: "placeholder" };
          continue;
        }
        out[categoryId] = { kind: "tribal", ...tribalPresetSlot(found.preset, this.catalogue) };
        continue;
      }
      if (slot.kind === "people") {
        out[categoryId] = { kind: "placeholder" };
        continue;
      }
      if (slot.kind !== "sources") {
        out[categoryId] = { kind: slot.kind };
        continue;
      }
      const sources: ResolvedSource[] = [];
      for (const ref of slot.sources) {
        if (ref.list) {
          const list = await this.wordListSource(ref.list, recipePath, categoryId);
          if (list) sources.push({ weight: ref.weight, ...list });
        } else if (ref.pack) {
          const draw = await this.packSource(ref.pack, recipePath);
          if (draw) sources.push({ weight: ref.weight, draw });
        }
      }
      out[categoryId] =
        sources.length > 0
          ? { kind: "sources", sources, mode: slot.mode, gender: slot.gender, section: slot.section }
          : NAME_WORDS.categories[categoryId]?.length
            ? { kind: "built-in" }
            : { kind: "placeholder" };
    }
    // The native pack fills the native place and people slots the recipe leaves unset (colonial parts only).
    if (recipe.native && recipe.shape.part !== "organic") {
      for (const categoryId of NATIVE_PACK_CATEGORIES) {
        if (recipe.slots[categoryId]) continue;
        const draw = await this.packSource(recipe.native, recipePath);
        if (draw) out[categoryId] = { kind: "sources", sources: [{ weight: 1, draw }] };
      }
    }
    return out;
  }

  /** §9.2: the matching section, the whole list if it has none, else the built-in list with a notice. */
  private async wordListSource(target: string, from: string, categoryId: string): Promise<Omit<ResolvedSource, "weight"> | null> {
    const file = await this.resolveLink(target, from);
    const content = file ? await this.read(file) : null;
    if (!file || content === null || !isWordListContent(content)) {
      this.notices.add(`Word list “${target}” wasn't found.`);
      return null;
    }
    let list: WordListFileData = parseWordListFileContent(content, file.basename);
    if (list.templateOf) {
      const templateFile = await this.resolveLink(list.templateOf, file.path);
      const templateContent = templateFile ? await this.read(templateFile) : null;
      if (templateContent !== null && isWordListContent(templateContent)) {
        list = mergeWordListWithTemplate(list, parseWordListFileContent(templateContent));
      } else {
        this.notices.add(`Template “${list.templateOf}” for word list “${target}” is missing.`);
      }
    }
    const label = categoryLabels().get(categoryId) ?? categoryId;
    const section = wordListSection(list.list, label);
    if (section === null) {
      this.notices.add(`“${target}” has no “${label}” section; using the built-in list.`);
      const builtIn = NAME_WORDS.categories[categoryId];
      return builtIn ? { entries: builtIn } : null;
    }
    // Plain word lists in word slots keep the entries path, so their output is unchanged. Packs, tags
    // and name slots (where a listed word becomes a name) take the items path.
    if (!needsItems(section) && !NAME_SLOTS.has(categoryId)) return { entries: section.entries.map(toNameWordEntry) };
    const listFile = file;
    const { items, notices } = await resolveWordListItems(section, list.packName || file.basename, async (pack) => {
      const packFile = await this.resolveLink(pack, listFile.path);
      const packContent = packFile ? await this.read(packFile) : null;
      if (!packFile || packContent === null) return { missing: true };
      // Presets brief §10.2: a tribal preset draws short tribal names; recipes and word lists stay refused.
      if (isModulePresetContent(packContent)) {
        const preset = parseModulePreset(packContent, packFile.basename).preset;
        if (!preset) return { notPack: true };
        const draw = tribalPresetDraw(preset, this.catalogue);
        return { draw: (_request, _mode, rng) => draw(rng) };
      }
      if (isWordListContent(packContent) || isRecipeContent(packContent)) return { notPack: true };
      const draw = await this.packSource(pack, listFile.path);
      return draw ? { draw } : { missing: true };
    });
    for (const n of notices) this.notices.add(n);
    if (items.length === 0) return null;
    return { items, itemsLabel: `“${list.packName || file.basename}” › “${section.name}”` };
  }

  /** Land brief §9.5: a biome with its `//` pack lines resolved to draws (whole names). */
  async withPackDraws(biome: Biome, from: string): Promise<Biome> {
    if (!biome.packLines) return biome;
    const packDraws: NonNullable<Biome["packDraws"]> = {};
    for (const [list, lines] of Object.entries(biome.packLines)) {
      for (const line of lines ?? []) {
        const draw = await this.packSource(line.pack, from);
        if (!draw) continue;
        (packDraws[list] ??= []).push({ weight: line.weight, draw: (rng) => draw({}, "whole", rng) });
      }
    }
    return { ...biome, packDraws };
  }

  /** A drawer for one name pack: stem or whole names (§5), honouring section and gender (§10). */
/** Bynames brief §2.4: a pack's draw, by the same path word-list `//` lines use; notices are kept. */
  async packDraw(target: string, from: string): Promise<{ draw: ResolvedSource["draw"] | null; notices: string[] }> {
    const draw = await this.packSource(target, from);
    return { draw, notices: [...this.notices] };
  }

  private async packSource(target: string, from: string): Promise<ResolvedSource["draw"] | null> {
    const file = await this.resolveLink(target, from);
    const content = file ? await this.read(file) : null;
    if (!file || content === null) {
      this.notices.add(`Pack “${target}” wasn't found.`);
      return null;
    }
    let parsed: NamesFileData = parseNamesFileContent(content);
    if (parsed.templateOf) {
      const templateFile = await this.resolveLink(parsed.templateOf, file.path);
      const templateContent = templateFile ? await this.read(templateFile) : null;
      const applied = applyTemplate(parsed, templateContent !== null ? parseNamesFileContent(templateContent) : undefined);
      if (applied.error) {
        this.notices.add(applied.error);
        return null;
      }
      parsed = applied.parsed;
    }
    const faithfulness = this.settings.faithfulness ?? 2;
    const strictness = this.settings.strictness ?? 3;
    const seedFrom = (rng: () => number) => Math.floor(rng() * 0x100000000) >>> 0;
    const pick = <T>(items: T[], rng: () => number) => (items.length > 0 ? items[Math.floor(rng() * items.length)] : null);
    const cache = new Map<string, unknown>();
    const cached = <T>(key: string, build: () => T): T => {
      if (!cache.has(key)) cache.set(key, build());
      return cache.get(key) as T;
    };
    const namesFor = (request: SectionRequest): string[] => {
      if (parsed.sectioned && (request.section || request.gender)) {
        const selection = selectSectionNames(parsed.sectioned, request);
        for (const n of selection.notices) this.notices.add(`${parsed.packName}: ${n}`);
        listLabels.set(requestKey(request), selection.used);
        return selection.names;
      }
      return parsed.names;
    };
    const listLabels = new Map<string, string>();
    // Compound brief §2.3: a section under the Breakdown minimum is loosened, with one notice
    // (where it used to fall back to the whole pack); whole packs draw as before.
    const markovName = (names: string[], key: string, rng: () => number) => {
      if (names.length === 0) return null;
      const model = cached(key, () => MarkovModel.build(names));
      const label = listLabels.get(key);
      const loosened = label ? breakdownSettingsFor(names.length, strictness) : { allowSourceCopies: false, strictness };
      if (label && loosened.allowSourceCopies) this.notices.add(`${parsed.packName}: ${smallListNotice(label, names.length)}`);
      return model.generateDetailed({ count: 1, faithfulness, ...loosened, seed: seedFrom(rng) }).names[0] ?? pick(names, rng);
    };
    const requestKey = (r: SectionRequest) => `${r.section ?? ""}|${r.gender ?? ""}`;

    switch (parsed.packType) {
      case "listPack":
        return (request, _mode, rng) => pick(namesFor(request), rng);
      case "breakdownPack":
        return (request, _mode, rng) => markovName(namesFor(request), requestKey(request), rng);
      case "placePack":
        // Place generators brief §2.4: breakdown, list or compound, by the pack's placeGenerator.
        return placePackDraw(parsed, this.settings, (n) => this.notices.add(n));
      case "compoundPack": {
        // Compound brief §4.5: a slot's section picks a title; a gender draw uses a title of the
        // same name where a part has one (compoundPartsFor falls back to all of a part's names).
        const data = compoundPartData(parsed);
        const settings = compoundSettings(parsed);
        return (request, mode: NameMode, rng) => {
          const parts = compoundPartsFor(data, request.section ?? request.gender);
          if (mode === "stem") {
            const first = parts[0] ?? [];
            return partIsBreakdown(settings.generator, parsed.compoundPartGenerators, 0)
              ? markovName(first, `part1|${requestKey(request)}`, rng)
              : pick(first, rng);
          }
          return generateCompoundNamesDetailed(parts, { count: 1, ...settings, faithfulness, strictness, seed: seedFrom(rng) }).names[0] ?? null;
        };
      }
      case "mixPack":
        return (request, mode, rng) => {
          const resolved = resolveMixSources(file.path, parsed, this.index, undefined, request);
          if (resolved.error) {
            this.notices.add(resolved.error);
            return null;
          }
          const corpus = buildWeightedCorpus(resolved.sources);
          const key = `mix|${requestKey(request)}`;
          if (!resolved.placeParts || corpus.length === 0) return markovName(corpus, key, rng);
          // Markov quality brief §7: a mix made only of breakdown place packs keeps its openings and endings.
          const { placeParts } = resolved;
          const model = cached(key, () => PlaceNameModel.build(corpus, placeBuildOptions(placeParts)));
          if (mode === "stem") return model.sampleStem(rng, faithfulness, strictness);
          return model.generateDetailed({ count: 1, faithfulness, strictness, seed: seedFrom(rng) }).names[0] ?? pick(corpus, rng);
        };
    }
  }
}
