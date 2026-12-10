// Recipe packs (names-reference §6–§7). No Obsidian imports: the host parses the frontmatter YAML
// into a plain object and hands it here.

import { SETTLEMENT_SIZES } from "../settlement/data";
import { type BiomeCatalogue, BUILT_IN_BIOMES, findBiome, TERRAIN_CHOICES } from "../biomes";
import { findTradition, TRIBAL_GROUP_TYPES, TRIBAL_PERSPECTIVES, TRIBAL_REGISTERS } from "../tribes/engine";
import type { TribalSlotFields } from "../tribes/slotFill";

export type Register = "modern" | "mixed" | "traditional";
export type Joining = "fused" | "balanced" | "spaced";
export type ShapePart = "organic" | "new-land" | "established";
export type NameMode = "stem" | "whole";

export interface SourceRef {
  /** A name pack link target (without brackets). */
  pack?: string;
  /** A word-list pack link target (without brackets). */
  list?: string;
  weight: number;
}

export type SlotSetting =
  | { kind: "built-in" }
  | { kind: "ignore" }
  | { kind: "placeholder" }
  /** Tribal brief §20.1: tribal names fill the slot; `tradition` is a tradition key or "auto".
   * Presets brief §5.1: plus the slot's own choices from the tribal sentence. */
  | ({ kind: "tribal"; tradition: string; /** Presets brief §10.1: a tribal preset's note name. */ preset?: string } & TribalSlotFields)
  /** Land brief §5.1: "From the biome"; only offered for colonial livestock and crops. */
  | { kind: "biome" }
  /** Northern Europe brief 5c §13.1: real-world or generated names, filled by the people filler after the run (the engine draws the placeholder). */
  | { kind: "people"; mode: "real" | "generated" }
  | {
      kind: "sources";
      sources: SourceRef[];
      mode?: NameMode;
      gender?: { male: number; female: number };
      section?: string;
    };

export interface RecipeSettings {
  setting: string;
  template: boolean;
  templateOf?: string;
  /** `biome` (Tribal brief §19.1): a biome id, or "unknown" for native placeholders. */
  /** `terrain` (Land brief §4.1): a terrain id, a custom terrain id or "any". A biome pack is a
   * link, "[[Salt Marshes]]". */
  shape: { part: ShapePart; region: string; tradition: string; context: string; biome: string; terrain: string; feature: string; /** Stellar brief §5.8: alien life under a space biome (absent: none). */ aliens?: boolean; /** Urban brief §8: a settlement names preset's size key; draws settlement names at that size. */ settlement?: string; /** Brief 8 §21.3 and M4 close: the mix switch and the four dials (naming style, people, holy, land); absent is as one culture, so older presets load unchanged. */ mix?: boolean; dials?: { namingStyle?: string; people?: string; holy?: string; land?: string }; /** Brief 8 §26: the extra settings (up to two); absent is none. */ extras?: string[] };
  slots: Record<string, SlotSetting>;
  generics: Record<string, string>;
  register: Register;
  render: { joining: Joining; linkingHyphens: boolean; etymology: boolean };
  /** The takeover pack (link target): the coloniser's language that adapts native names. Colonial parts only. */
  takeover?: string;
  /** The native pack (link target): native place and people slots left unset draw from it. Colonial parts only. */
  native?: string;
  /** Presets brief §6.1: the recipe's own word-list note (link target); never inherited. */
  words?: string;
}

/** A recipe as written: every setting optional, so a derived recipe can inherit per setting. */
export interface RecipePartial {
  setting?: string;
  template?: boolean;
  templateOf?: string;
  shape?: Partial<RecipeSettings["shape"]>;
  slots?: Record<string, SlotSetting>;
  generics?: Record<string, string>;
  register?: Register;
  render?: Partial<RecipeSettings["render"]>;
  takeover?: string;
  native?: string;
  words?: string;
}

export const RECIPE_DEFAULTS: RecipeSettings = {
  setting: "",
  template: false,
  shape: { part: "organic", region: "all-britain", tradition: "general", context: "none", biome: "unknown", terrain: "any", feature: "any" },
  slots: {},
  generics: {},
  register: "mixed",
  render: { joining: "balanced", linkingHyphens: true, etymology: false },
};

const PARTS: ShapePart[] = ["organic", "new-land", "established"];
const REGISTERS: Register[] = ["modern", "mixed", "traditional"];
const JOININGS: Joining[] = ["fused", "balanced", "spaced"];

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : undefined);
const bool = (v: unknown) => (typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : undefined);

/** "[[Saxon names]]" or "[[Saxon names|alias]]" → "Saxon names". */
export function linkTarget(v: unknown): string | undefined {
  const s = str(v);
  if (!s) return undefined;
  const target = s.replace(/^\[\[|\]\]$/g, "").split("|")[0].trim();
  return target || undefined;
}

function readSlot(v: unknown, problems: string[], id: string): SlotSetting | undefined {
  if (v === "built-in" || v === "ignore" || v === "placeholder" || v === "biome") return { kind: v };
  if (isObject(v) && (v.people === "real" || v.people === "generated")) return { kind: "people", mode: v.people };
  if (!isObject(v)) {
    problems.push(`Slot “${id}” isn't built-in, ignore, placeholder or a list of sources.`);
    return undefined;
  }
  // Tribal brief §20.1: { tribal: bantu } or { tribal: auto }.
  if (typeof v.tribal === "string") {
    const tradition = v.tribal.trim();
    // Presets brief §10.1: { tribal: "[[Highland Tribes]]" } names a tribal preset.
    if (tradition.startsWith("[[")) {
      const preset = linkTarget(tradition);
      if (preset) return { kind: "tribal", tradition: "general", preset };
    }
    if (!(tradition === "auto" || findTradition(tradition))) {
      problems.push(`Slot “${id}” names an unknown tradition “${tradition}”.`);
      return undefined;
    }
    return { kind: "tribal", tradition, ...readTribalFields(v, problems, id) };
  }
  const raw = Array.isArray(v.sources) ? v.sources : [];
  const sources: SourceRef[] = [];
  for (const item of raw) {
    if (!isObject(item)) continue;
    const pack = linkTarget(item.pack);
    const list = linkTarget(item.list);
    if (!pack && !list) continue;
    const weight = Number(item.weight);
    sources.push({ ...(pack ? { pack } : {}), ...(list ? { list } : {}), weight: Number.isFinite(weight) && weight > 0 ? weight : 1 });
  }
  if (sources.length === 0) {
    problems.push(`Slot “${id}” has no usable sources.`);
    return undefined;
  }
  const slot: SlotSetting = { kind: "sources", sources };
  if (v.mode === "stem" || v.mode === "whole") slot.mode = v.mode;
  if (isObject(v.gender)) {
    const male = Number(v.gender.male);
    const female = Number(v.gender.female);
    if (Number.isFinite(male) && Number.isFinite(female) && male + female > 0) slot.gender = { male, female };
  }
  const section = str(v.section);
  if (section) slot.section = section;
  return slot;
}

/** Presets brief §5.1: a tribal slot's own choices; unknown values are reported and skipped. */
function readTribalFields(v: Record<string, unknown>, problems: string[], id: string): TribalSlotFields {
  const out: TribalSlotFields = {};
  const check = (key: keyof TribalSlotFields, ok: (value: string) => boolean) => {
    const value = str(v[key]);
    if (!value) return;
    if (ok(value)) out[key] = value;
    else problems.push(`Slot “${id}” has an unknown ${key} “${value}”.`);
  };
  check("biome", (b) => !!findBiome(b) && !findBiome(b)!.space);
  check("terrain", (t) => TERRAIN_CHOICES.some((x) => x.id === t));
  check("groupType", (g) => TRIBAL_GROUP_TYPES.some((x) => x.key === g));
  check("perspective", (p) => TRIBAL_PERSPECTIVES.includes(p));
  check("register", (r) => (TRIBAL_REGISTERS as readonly string[]).includes(r));
  return out;
}

/**
 * Reads a recipe's frontmatter object. Unknown or invalid values are reported and skipped. A biome's
 * own terrains (a pack's, including one that replaces a built-in) are known through `catalogue`.
 */
export function readRecipe(fm: Record<string, unknown>, catalogue: BiomeCatalogue = BUILT_IN_BIOMES): { recipe: RecipePartial; problems: string[] } {
  const problems: string[] = [];
  const recipe: RecipePartial = {};
  const setting = str(fm.setting);
  if (setting !== undefined) recipe.setting = setting;
  const template = bool(fm.template);
  if (template !== undefined) recipe.template = template;
  const templateOf = linkTarget(fm["template-of"]);
  if (templateOf) recipe.templateOf = templateOf;

  if (isObject(fm.shape)) {
    const shape: Partial<RecipeSettings["shape"]> = {};
    const part = str(fm.shape.part);
    if (part && PARTS.includes(part as ShapePart)) shape.part = part as ShapePart;
    else if (part) problems.push(`Unknown shape part “${part}”.`);
    for (const key of ["region", "tradition", "context", "feature"] as const) {
      const value = str(fm.shape[key]);
      if (value) shape[key] = value;
    }
    // Tribal brief §19.1: a biome id or "unknown"; anything else is reported and skipped.
    const biome = str(fm.shape.biome);
    if (biome && /^\[\[/.test(biome)) {
      // Land brief §4.1: a biome pack, kept as a link for the host to resolve.
      const target = linkTarget(biome);
      if (target) shape.biome = `[[${target}]]`;
    } else if (biome && (biome === "unknown" || catalogue.find(biome))) shape.biome = biome;
    else if (biome) problems.push(`Unknown biome “${biome}”.`);
    // Land brief §4.1: a terrain id or any; a custom terrain is only known once a pack resolves.
    const terrain = str(fm.shape.terrain);
    if (terrain && (TERRAIN_CHOICES.some((t) => t.id === terrain) || shape.biome?.startsWith("[[") || catalogue.find(shape.biome)?.customTerrains?.some((t) => t.id === terrain))) shape.terrain = terrain;
    else if (terrain) problems.push(`Unknown terrain “${terrain}”.`);
    // Stellar brief §5.8: the alien life link, saved as aliens: true; absent means none.
    const aliens = bool(fm.shape.aliens);
    if (aliens !== undefined) shape.aliens = aliens;
    // Urban brief §8: a settlement names preset's size.
    const settlement = str(fm.shape.settlement);
    if (settlement && SETTLEMENT_SIZES.some((s) => s.key === settlement)) shape.settlement = settlement;
    else if (settlement) problems.push(`Unknown settlement size “${settlement}”.`);
    // Brief 8: the mix switch and the dials, each optional; an older preset has none and reads as one culture.
    if (bool(fm.shape.mix) === true) {
      shape.mix = true;
      if (isObject(fm.shape.dials)) {
        const d = fm.shape.dials as Record<string, unknown>;
        const dials: NonNullable<typeof shape.dials> = {};
        for (const k of ["namingStyle", "people", "holy", "land"] as const) { const v = str(d[k]); if (v) dials[k] = v; }
        if (Object.keys(dials).length > 0) shape.dials = dials;
      }
    }
    if (Array.isArray(fm.shape.extras)) {
      const extras = (fm.shape.extras as unknown[]).filter((e): e is string => typeof e === "string" && e.length > 0).filter((e, i, all) => all.indexOf(e) === i).slice(0, 2);
      if (extras.length > 0) shape.extras = extras;
    }
    recipe.shape = shape;
  }
  if (isObject(fm.slots)) {
    recipe.slots = {};
    for (const [id, value] of Object.entries(fm.slots)) {
      const slot = readSlot(value, problems, id);
      if (slot) recipe.slots[id] = slot;
    }
  }
  if (isObject(fm.generics)) {
    recipe.generics = {};
    for (const [word, replacement] of Object.entries(fm.generics)) {
      const r = str(replacement);
      if (r) recipe.generics[word.trim().toLowerCase()] = r;
    }
  }
  const takeover = linkTarget(fm.takeover);
  if (takeover) recipe.takeover = takeover;
  const native = linkTarget(fm.native);
  if (native) recipe.native = native;
  const words = linkTarget(fm.words);
  if (words) recipe.words = words;
  const register = str(fm.register);
  if (register && REGISTERS.includes(register as Register)) recipe.register = register as Register;
  else if (register) problems.push(`Unknown register “${register}”.`);
  if (isObject(fm.render)) {
    const render: Partial<RecipeSettings["render"]> = {};
    const joining = str(fm.render.joining);
    if (joining && JOININGS.includes(joining as Joining)) render.joining = joining as Joining;
    else if (joining) problems.push(`Unknown joining “${joining}”.`);
    const hyphens = bool(fm.render["linking-hyphens"]);
    if (hyphens !== undefined) render.linkingHyphens = hyphens;
    const etymology = bool(fm.render.etymology);
    if (etymology !== undefined) render.etymology = etymology;
    recipe.render = render;
  }
  return { recipe, problems };
}

/**
 * §7: every setting the derived recipe leaves unset comes from the template — each shape and
 * render setting, each slot and each generic override separately.
 */
export function mergeRecipe(derived: RecipePartial, template: RecipePartial): RecipePartial {
  return {
    setting: derived.setting ?? template.setting,
    template: derived.template,
    templateOf: derived.templateOf,
    shape: { ...template.shape, ...derived.shape },
    slots: { ...template.slots, ...derived.slots },
    generics: { ...template.generics, ...derived.generics },
    register: derived.register ?? template.register,
    render: { ...template.render, ...derived.render },
    takeover: derived.takeover ?? template.takeover,
    native: derived.native ?? template.native,
    // Presets brief §6.1: each recipe has its own word-list note.
    ...(derived.words ? { words: derived.words } : {}),
  };
}

export function withDefaults(r: RecipePartial): RecipeSettings {
  return {
    setting: r.setting ?? RECIPE_DEFAULTS.setting,
    template: r.template ?? false,
    ...(r.templateOf ? { templateOf: r.templateOf } : {}),
    shape: { ...RECIPE_DEFAULTS.shape, ...r.shape },
    slots: { ...r.slots },
    generics: { ...r.generics },
    register: r.register ?? RECIPE_DEFAULTS.register,
    render: { ...RECIPE_DEFAULTS.render, ...r.render },
    ...(r.takeover ? { takeover: r.takeover } : {}),
    ...(r.native ? { native: r.native } : {}),
    ...(r.words ? { words: r.words } : {}),
  };
}

/** §7 checks, then the merge. A missing template, a chain, or a template with template-of stops generation. */
export function applyRecipeTemplate(
  derived: RecipePartial,
  template: RecipePartial | undefined,
  name: string,
): { recipe: RecipePartial; error?: string } {
  if (!derived.templateOf) return { recipe: derived };
  if (derived.template) return { recipe: derived, error: `“${name}” is a template, so it can't use template-of.` };
  if (!template) return { recipe: derived, error: `Template “${derived.templateOf}” is missing.` };
  if (template.templateOf) {
    return { recipe: derived, error: `Template “${derived.templateOf}” has its own template; only one level is allowed.` };
  }
  return { recipe: mergeRecipe(derived, template) };
}

/** Writes a recipe back to a frontmatter object (only the settings present). */
export function recipeToFrontmatter(r: RecipePartial): Record<string, unknown> {
  const out: Record<string, unknown> = { type: "recipe", setting: r.setting ?? "" };
  if (r.template) out.template = true;
  if (r.templateOf) out["template-of"] = `[[${r.templateOf}]]`;
  if (r.shape && Object.keys(r.shape).length > 0) {
    // Tribal brief §19.1: "unknown" is the default and is never written.
    const { biome, terrain, aliens, ...rest } = r.shape;
    out.shape = {
      ...rest,
      ...(aliens ? { aliens: true } : {}),
      ...(biome && biome !== "unknown" ? { biome } : {}),
      // Land brief §4.1: "any" is the default and is never written.
      ...(terrain && terrain !== "any" ? { terrain } : {}),
    };
  }
  if (r.slots && Object.keys(r.slots).length > 0) {
    out.slots = Object.fromEntries(
      Object.entries(r.slots).map(([id, slot]) => {
        if (slot.kind === "tribal") {
          // Presets brief §5.1: only the choices that differ from the slot's defaults are written.
          if (slot.preset) return [id, { tribal: `[[${slot.preset}]]` }];
          const { kind: _kind, tradition, preset: _preset, ...fields } = slot;
          const own = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== "" && value !== "any"));
          return [id, { tribal: tradition, ...own }];
        }
        if (slot.kind === "people") return [id, { people: slot.mode }];
        if (slot.kind !== "sources") return [id, slot.kind];
        const value: Record<string, unknown> = {
          sources: slot.sources.map((s) => ({
            ...(s.pack ? { pack: `[[${s.pack}]]` } : {}),
            ...(s.list ? { list: `[[${s.list}]]` } : {}),
            weight: s.weight,
          })),
        };
        if (slot.mode) value.mode = slot.mode;
        if (slot.section) value.section = slot.section;
        if (slot.gender) value.gender = { ...slot.gender };
        return [id, value];
      }),
    );
  }
  if (r.generics && Object.keys(r.generics).length > 0) out.generics = { ...r.generics };
  if (r.register) out.register = r.register;
  if (r.render && Object.keys(r.render).length > 0) {
    const render: Record<string, unknown> = {};
    if (r.render.joining) render.joining = r.render.joining;
    if (r.render.linkingHyphens !== undefined) render["linking-hyphens"] = r.render.linkingHyphens;
    if (r.render.etymology !== undefined) render.etymology = r.render.etymology;
    out.render = render;
  }
  if (r.takeover) out.takeover = `[[${r.takeover}]]`;
  if (r.native) out.native = `[[${r.native}]]`;
  if (r.words) out.words = `[[${r.words}]]`;
  return out;
}

/**
 * The british place names module's fixed built-in recipe (river brief §2): organic shapes in the
 * chosen region (a region code, or undefined for All Britain), modern words, balanced joining,
 * linking hyphens, no slots mapped.
 */
export function britishPlaceNamesRecipe(region: string | undefined, biome?: string, terrain?: string): RecipeSettings {
  return withDefaults({
    shape: { part: "organic", region: region ?? "all-britain", biome: biome ?? "unknown", terrain: terrain ?? "any", feature: "any" },
    register: "modern",
    render: { joining: "balanced", linkingHyphens: true, etymology: false },
  });
}

/**
 * The exploration and empire expansion place names modules' fixed built-in recipe (river brief §3):
 * colonial part 2 (`new-land`) or 2a (`established`) with the module's tradition and context
 * (undefined for General and none), modern words, balanced joining, linking hyphens, no slots.
 * A biome (Tribal brief §19.4) fills native wildlife and plants; undefined leaves placeholders.
 */
export function colonialPlaceNamesRecipe(
  part: "new-land" | "established",
  tradition: string | undefined,
  context: string | undefined,
  biome?: string,
  terrain?: string,
  aliens?: boolean,
): RecipeSettings {
  return withDefaults({
    shape: { part, tradition: tradition ?? "general", context: context ?? "none", biome: biome ?? "unknown", terrain: terrain ?? "any", feature: "any", ...(aliens ? { aliens: true } : {}) },
    register: "modern",
    render: { joining: "balanced", linkingHyphens: true, etymology: false },
  });
}
