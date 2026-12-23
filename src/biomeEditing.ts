// The biome editor's reading and writing (biome editor brief §3, §4). No Obsidian imports.
//
// The editor shows a biome as one box per list and saves it as the same biome note as before: only
// the lists that differ from the base are written. A note is edited section by section, so every
// section the user hasn't changed in the editor stays exactly as it was written.

import { type Biome, type BiomeCatalogue, biomeChoiceId, type BiomeList, TERRAIN_CHOICES, type Weighted, wordEntry } from "./biomes";
import { biomeClashes, biomeMark } from "./biomeMenus";
import {
  builtInForPackName,
  fmt,
  groupIds,
  kebab,
  key,
  lines,
  LIST_SECTIONS,
  parseBiomePackContent,
  recordKey,
  type TerrainPart,
  terrainHeading,
  terrainId,
  weightedItems,
} from "./biomePacks";
import { COLONIAL_DATA } from "./colonialShapes";
import type { NameWordEntry } from "./names/engine";
import { wordTable } from "./names/starterTemplates";
import { type NoteName, newNameProblem, phraseProblem } from "./noteNames";
import { type PackLine, parseWordList } from "./packs/wordList";
import { PLACE_SHAPE_DATA } from "./placeShapes";
import { once } from "./tableData";

const norm = (s: string) => s.trim().toLowerCase();

// ── Fields and tabs ─────────────────────────────────────────────────────────

/** One box: a list's id, "shape groups" or "shape generics", or a terrain's part ("coast/short land"). */
export type BiomeFieldId = string;

export interface BiomeTab {
  id: string;
  label: string;
  /** The tab's boxes; the Terrains and About tabs draw their own. */
  fields: BiomeFieldId[];
}

export const BIOME_TABS: readonly BiomeTab[] = [
  { id: "wildlife", label: "Wildlife", fields: ["wildAnimals", "birds", "creatures"] },
  { id: "plants", label: "Plants", fields: ["trees", "plants"] },
  { id: "farming", label: "Farming", fields: ["crops", "livestock"] },
  { id: "peoples", label: "Peoples", fields: ["lifeways", "sacred", "materials"] },
  { id: "land", label: "Land and seasons", fields: ["ground", "resources", "seasons"] },
  { id: "terrains", label: "Terrains", fields: [] },
  { id: "shapes", label: "Shapes", fields: ["shape groups", "shape generics"] },
  { id: "about", label: "About", fields: [] },
];

const TERRAIN_PARTS: readonly TerrainPart[] = ["land", "water", "short land", "short water"];
const SHAPE_PARTS: readonly TerrainPart[] = ["shape groups", "shape generics"];
const PART_LABELS: Record<TerrainPart, string> = {
  land: "Land phrases",
  water: "Water phrases",
  "short land": "Land words",
  "short water": "Water words",
  "shape groups": "Shape groups",
  "shape generics": "Shape generics",
};

export const terrainField = (terrain: string, part: TerrainPart): BiomeFieldId => `${terrain}/${part}`;

/** A terrain's boxes: its phrases and words, and a terrain of the user's own also has its shapes. */
export const terrainFields = (row: TerrainRow): BiomeFieldId[] => [...TERRAIN_PARTS, ...(row.custom ? SHAPE_PARTS : [])].map((p) => terrainField(row.id, p));

function splitField(id: BiomeFieldId): { terrain?: string; part?: TerrainPart; list?: BiomeList } {
  const slash = id.indexOf("/");
  if (slash > 0) return { terrain: id.slice(0, slash), part: id.slice(slash + 1) as TerrainPart };
  if (id === "shape groups" || id === "shape generics") return { part: id };
  return { list: id as BiomeList };
}

/** Whether a box holds shape weights rather than words. */
export const isShapeField = (id: BiomeFieldId): boolean => SHAPE_PARTS.includes(splitField(id).part!);

export function fieldLabel(id: BiomeFieldId): string {
  const { part, list } = splitField(id);
  return part ? PART_LABELS[part] : LIST_SECTIONS.find(([l]) => l === list)![1];
}

/** What a box is for, as its tooltip. */
export function fieldTip(id: BiomeFieldId): string {
  const { part, terrain } = splitField(id);
  if (part === "land" || part === "water") return "Whole phrases for tribal names, such as “Stony Heights”";
  if (part === "short land" || part === "short water") return "Single words for place names, such as “ridge”";
  if (part) return `How often each kind of place is named${terrain ? " in this terrain" : ""}: 2 is twice as often, 0.5 half as often`;
  return "One entry per line; “boar (2)” is drawn twice as often as “boar”";
}

// ── Terrains ────────────────────────────────────────────────────────────────

export interface TerrainRow {
  id: string;
  label: string;
  weight: number;
  /** The user's own terrain, or a space biome's: not one of the eight. */
  custom: boolean;
}

/** A biome's terrains with their weights: the eight, then its own. A space biome's eight only show if they have a weight. */
export function terrainRows(b: Biome): TerrainRow[] {
  const builtIn = TERRAIN_CHOICES.filter((t) => t.id !== "any" && (!b.space || (b.terrainWeights[t.id] ?? 0) > 0));
  return [
    ...builtIn.map((t) => ({ id: t.id, label: t.label, weight: b.terrainWeights[t.id] ?? 0, custom: false })),
    ...(b.customTerrains ?? []).map((t) => ({ id: t.id, label: t.label, weight: b.terrainWeights[t.id] ?? 0, custom: true })),
  ];
}

/** Two sets of terrain weights are the same if every terrain is: a terrain of the eight at 0 isn't in the biome. */
export const terrainsKey = (rows: readonly TerrainRow[]): string => recordKey(Object.fromEntries(rows.filter((r) => r.custom || r.weight > 0).map((r) => [r.id, r.weight])));

/** A new terrain's row, or why it can't be added. */
export function newTerrain(raw: string, rows: readonly TerrainRow[]): { row?: TerrainRow; problem?: string } {
  const label = raw.trim().replace(/\s+/g, " ");
  if (!label) return { problem: "Give the terrain a name." };
  if (!kebab(label) || /[(),:|#[\]]/.test(label)) return { problem: "A terrain's name can't have brackets, commas, colons, # or | in it." };
  const id = kebab(label);
  if (id === "any" || terrainId(label, []) || rows.some((r) => r.id === id || norm(r.label) === norm(label))) return { problem: `This biome already has a terrain called “${label}”.` };
  return { row: { id, label, weight: 10, custom: true } };
}

// ── Box text ────────────────────────────────────────────────────────────────

/** The full word entries behind a box, for a list whose words carry older forms (Britain's, and a note's tables). */
function fieldEntries(b: Biome, id: BiomeFieldId): NameWordEntry[] | undefined {
  const { terrain, part, list } = splitField(id);
  if (list) return b.entries?.[list];
  if ((part === "short land" || part === "short water") && b.terrainTags) {
    return (b.entries?.[part === "short land" ? "shortLand" : "shortWater"] ?? []).filter((e) => b.terrainTags![e.modern]?.includes(terrain!));
  }
  return undefined;
}

/** Whether a box is saved as a word table: those lists keep each word's older forms, and take no weights. */
export const isTableField = (b: Biome, id: BiomeFieldId): boolean => fieldEntries(b, id) !== undefined;

function fieldWords(b: Biome, id: BiomeFieldId): Weighted[] {
  const { terrain, part, list } = splitField(id);
  const entries = fieldEntries(b, id);
  // A word can have several entries (stream: burn, beck); its box lists it once.
  if (entries) return [...new Set(entries.map((e) => e.modern))].map((w) => [w, 1]);
  if (list) return b[list];
  if (part === "land" || part === "water") return b[part][terrain!] ?? [];
  if (part === "short land" || part === "short water") return b.short[part === "short land" ? "land" : "water"][terrain!] ?? [];
  const shapes = terrain ? b.customTerrains?.find((t) => t.id === terrain)?.shapeMultipliers : b.shapeMultipliers;
  return Object.entries(shapes?.[part === "shape groups" ? "groups" : "generics"] ?? {});
}

function packText(p: PackLine): string {
  const tags = [...(p.gender ? [p.gender] : []), ...(p.weight !== 1 ? [fmt(p.weight)] : [])];
  return `// ${p.pack}${tags.length ? ` (${tags.join(", ")})` : ""}`;
}

/** A box's text: one entry per line, its weight after it where it isn't 1 (always, for shapes), then any `//` pack lines. */
export function fieldText(b: Biome, id: BiomeFieldId): string {
  const always = isShapeField(id);
  const { list } = splitField(id);
  return [
    ...fieldWords(b, id).map(([w, n]) => (always || n !== 1 ? `${w} (${fmt(n)})` : w)),
    ...(list ? (b.packLines?.[list] ?? []).map(packText) : []),
  ].join("\n");
}

/** A box's entries. A line may also hold several, separated by commas, and a pasted list's bullets are dropped. */
export function parseField(id: BiomeFieldId, text: string): { words: Weighted[]; packs: PackLine[] } {
  const words: Weighted[] = [];
  const packs: PackLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/^[-*+]\s+/, "");
    if (line.startsWith("//")) {
      const pack = parseWordList(line).unsectionedPacks[0];
      if (pack) packs.push(pack);
    } else words.push(...weightedItems(line));
  }
  if (splitField(id).part === "shape groups") return { words: words.map(([w, n]) => [groupIds().get(norm(w)) ?? w, n]), packs };
  return { words, packs };
}

/** How many entries a box holds. */
export function fieldCount(id: BiomeFieldId, text: string): number {
  const { words, packs } = parseField(id, text);
  return words.length + packs.length;
}

/** Two texts with the same key are the same list: the order doesn't count, nor do weights in a word table. */
export function fieldKey(id: BiomeFieldId, text: string, table = false): string {
  const { words, packs } = parseField(id, text);
  const packKey = packs.map((p) => norm(packText(p))).sort().join("\n");
  return `${table ? [...new Set(words.map(([w]) => norm(w)))].sort().join("\n") : key(words)}\n${packKey}`;
}

const shapeIds = once(() => {
  const generics = new Set<string>();
  for (const g of [...PLACE_SHAPE_DATA.groups, ...COLONIAL_DATA.groups] as { generics?: (string | { id: string })[] }[]) {
    for (const x of g.generics ?? []) generics.add(typeof x === "string" ? x : x.id);
  }
  return { groups: new Set(groupIds().values()), generics };
});

/** What's wrong in a box, as the line under it; undefined when it's fine. `base` is what the biome is based on. */
export function fieldProblem(id: BiomeFieldId, text: string, base: Biome, table: boolean): string | undefined {
  const { words, packs } = parseField(id, text);
  const { part, list } = splitField(id);
  if (list && words.length === 0 && packs.length === 0 && base[list].length > 0) return "This list can't be empty: add an entry, or revert it.";
  const odd = words.find(([w]) => /[()|]/.test(w) || !w);
  if (odd) return `“${odd[0]}” isn't read as a word and a weight: write it as “boar (2)”.`;
  if (packs.length > 0 && !list) return "A // pack line only works in the word lists.";
  if (part && SHAPE_PARTS.includes(part)) {
    const known = part === "shape groups" ? shapeIds().groups : shapeIds().generics;
    const unknown = words.find(([w]) => !known.has(w));
    if (unknown) return `There's no shape ${part === "shape groups" ? "group" : "generic"} called “${unknown[0]}”.`;
  }
  if (table && words.some(([, n]) => n !== 1)) return "This list keeps each word's older forms, so it takes no weights: they won't be saved.";
  return undefined;
}

/** Whether a box's problem stops the save (weights a table can't hold are only dropped). */
export function fieldBlocks(id: BiomeFieldId, text: string, base: Biome, table: boolean): boolean {
  return fieldProblem(id, text, base, table) !== undefined && fieldProblem(id, text, base, false) !== undefined;
}

/** A box as its section's body, in the note's own format. */
function fieldBody(id: BiomeFieldId, text: string, known: readonly Biome[], table: boolean): string {
  const { words, packs } = parseField(id, text);
  let body: string;
  if (table && words.length > 0) {
    // A word that was already there keeps its older forms, plural and joining; a new one is a plain word.
    const entries = [...new Map(words.map(([w]) => [norm(w), w])).entries()].flatMap(([k, w]) => {
      for (const b of known) {
        const own = (fieldEntries(b, id) ?? []).filter((e) => norm(e.modern) === k);
        if (own.length > 0) return own;
      }
      return [wordEntry(w)];
    });
    body = wordTable(entries);
  } else body = lines(words, isShapeField(id) || id === "lifeways");
  return [body, packs.map(packText).join("\n")].filter(Boolean).join("\n");
}

// ── Saving ──────────────────────────────────────────────────────────────────

/** What the user has changed; anything missing is left as the note has it. */
export interface BiomeEdits {
  /** Box texts by field. */
  fields?: ReadonlyMap<BiomeFieldId, string>;
  terrains?: readonly TerrainRow[];
  guide?: string;
  phrase?: string;
  universalWords?: boolean;
}

export interface BiomeEditContext {
  /** The biome as it was loaded, and what it's based on. */
  current: Biome;
  base: Biome;
}

/** Whether a box of this biome is saved as a word table. */
export const fieldIsTable = ({ current, base }: BiomeEditContext, id: BiomeFieldId): boolean => isTableField(current, id) || isTableField(base, id);

interface NoteSection {
  /** The field it holds, "weights", or undefined for a heading nameForge doesn't know. */
  id: string | undefined;
  raw: string;
}

/** A note cut at its `##` headings, every character kept. */
function splitNote(content: string, custom: readonly { id: string; label: string }[]): { front: string; intro: string; sections: NoteSection[] } {
  const front = content.match(/^---\s*\n[\s\S]*?\n---[ \t]*(?:\r?\n|$)/)?.[0] ?? "";
  const parts = content.slice(front.length).split(/^(?=[ \t]*##\s)/m);
  const intro = /^[ \t]*##\s/.test(parts[0]) ? "" : parts.shift()!;
  const terrains = custom.map((t) => ({ ...t, phrase: "", shapeMultipliers: { groups: {}, generics: {} } }));
  const sections = parts.map((raw): NoteSection => {
    const heading = raw.trim().split(/\r?\n/, 1)[0].match(/^##\s+(.+?)\s*#*$/)?.[1] ?? "";
    const h = norm(heading);
    if (h === "terrain weights" || h === "terrains") return { id: "weights", raw };
    if (h === "shape groups" || h === "shape generics") return { id: h, raw };
    const list = LIST_SECTIONS.find(([, name, aliases]) => norm(name) === h || aliases.includes(h));
    if (list) return { id: list[0], raw };
    const th = terrainHeading(heading);
    const tid = th && terrainId(th.terrain, terrains);
    return { id: th && tid ? terrainField(tid, th.part) : undefined, raw };
  });
  return { front, intro, sections };
}

/** A frontmatter value, quoted only where YAML would misread it. */
function yamlValue(value: string): string {
  const v = value.trim().replace(/\s+/g, " ");
  if (!/^[^\p{L}\p{N}(]|: |:$| #/u.test(v)) return v;
  return v.includes('"') ? `'${v.replace(/'/g, "’")}'` : `"${v}"`;
}

/** Sets one frontmatter line, adds it, or takes it out (undefined). */
function setFront(front: string, name: string, value: string | undefined): string {
  const line = new RegExp(`^${name}:.*(?:\\r?\\n)`, "m");
  const written = value === undefined ? "" : `${name}: ${value}\n`;
  if (line.test(front)) return front.replace(line, () => written);
  return front.replace(/---[ \t]*(\r?\n)?$/, (end) => `${written}${end}`);
}

/**
 * A biome note with the user's changes. A list that is its base's again leaves the note, so it follows
 * the base; a changed one is written in §9.3 order; every other section is kept word for word.
 */
export function editBiomeNote(content: string, ctx: BiomeEditContext, edits: BiomeEdits): string {
  const { current, base } = ctx;
  const rows = edits.terrains ?? terrainRows(current);
  const allRows = [...rows, ...terrainRows(current).filter((r) => !rows.some((x) => x.id === r.id))];
  let { front, intro, sections } = splitNote(content, allRows.filter((r) => r.custom));

  const order = [
    "weights",
    ...allRows.flatMap((r) => [...TERRAIN_PARTS, ...SHAPE_PARTS].map((p) => terrainField(r.id, p))),
    ...LIST_SECTIONS.map(([id]) => id as string),
    "shape groups",
    "shape generics",
  ];
  const put = (id: string, heading: string, body: string | undefined) => {
    const at = sections.findIndex((s) => s.id === id);
    const later = sections.findIndex((s) => s.id !== undefined && order.indexOf(s.id) > order.indexOf(id));
    const index = at >= 0 ? at : later >= 0 ? later : sections.length;
    sections = sections.filter((s) => s.id !== id);
    if (body !== undefined) sections.splice(index, 0, { id, raw: `## ${heading}\n\n${body}${body ? "\n\n" : ""}` });
  };

  if (edits.terrains) {
    const removed = terrainRows(current).filter((r) => r.custom && !rows.some((x) => x.id === r.id));
    sections = sections.filter((s) => !removed.some((r) => s.id?.startsWith(`${r.id}/`)));
    const same = terrainsKey(rows) === terrainsKey(terrainRows(base));
    put("weights", "Terrain weights", same ? undefined : lines(rows.filter((r) => r.custom || r.weight > 0).map((r): Weighted => [r.label, r.weight]), true));
  }
  for (const [id, text] of edits.fields ?? []) {
    const { terrain, part, list } = splitField(id);
    const row = terrain ? rows.find((r) => r.id === terrain) : undefined;
    if (terrain && !row) continue;
    const table = fieldIsTable(ctx, id);
    const heading = row ? `${row.label}: ${part}` : list ? LIST_SECTIONS.find(([l]) => l === list)![1] : fieldLabel(id);
    const same = fieldKey(id, text, table) === fieldKey(id, fieldText(base, id), table);
    put(id, heading, same ? undefined : fieldBody(id, text, [current, base], table));
  }

  if (edits.guide !== undefined) {
    // A heading in the description would start a section of the note.
    const guide = edits.guide.trim().replace(/^[ \t]*#+[ \t]+/gm, "");
    const title = intro.match(/^[ \t]*#[ \t].*$/m)?.[0];
    intro = `\n${title ? `${title}\n\n` : ""}${guide ? `${guide}\n\n` : ""}`;
  }
  if (edits.phrase !== undefined) front = setFront(front, "phrase", edits.phrase.trim() ? yamlValue(edits.phrase) : undefined);
  if (edits.universalWords !== undefined) front = setFront(front, "universal-words", edits.universalWords === (base.universalWords !== false) ? undefined : String(edits.universalWords));

  // Blank lines only where a piece needs one before the next heading.
  let out = front + intro;
  for (const s of sections) {
    if (out && !/\n\r?\n$/.test(out)) out += out.endsWith("\n") ? "\n" : "\n\n";
    out += s.raw;
  }
  return out === content ? content : `${out.trimEnd()}\n`;
}

// ── New notes ───────────────────────────────────────────────────────────────

/** A biome note with nothing of its own yet: everything comes from its base. */
export function newBiomeNote(o: { name: string; basedOn: string; phrase?: string }): string {
  return ["---", "type: biome", `packName: ${yamlValue(o.name)}`, "setting: ", `based-on: "${o.basedOn}"`, ...(o.phrase ? [`phrase: ${yamlValue(o.phrase)}`] : []), "---", ""].join("\n");
}

/** The note that holds the user's version of a built-in: named after it, based on it. */
export const builtInNote = (b: Biome): string => newBiomeNote({ name: b.label, basedOn: b.id });

/** A duplicate: linked to its source by name, so any list the user hasn't changed follows the source. */
export const duplicateNote = (source: Biome, name: string, phrase: string): string => newBiomeNote({ name, basedOn: `[[${source.label}]]`, phrase });

/** A duplicate's phrase if the user gives none: "Temperate (Asia)" is "the temperate lands of Asia"; another name is "the {name}". */
export function suggestedPhrase(source: Biome, name: string): string {
  const n = name.trim().replace(/\s+/g, " ");
  if (!n) return "";
  const region = n.match(/^(.+?)\s*\((.+)\)$/);
  if (region && norm(region[1]) === norm(source.label)) return `${source.phrase} of ${region[2]}`;
  return /^the\b/i.test(n) ? n : `the ${n.toLowerCase()}`;
}

/** What's wrong with a duplicate's name or phrase, as the message to show. */
export function duplicateProblem(name: string, phrase: string, notes: readonly NoteName[], catalogue: BiomeCatalogue): string | undefined {
  const problem = newNameProblem(name, notes);
  if (problem) return problem === "Give the pack a name." ? "Give the copy a name." : problem;
  if (/[[\]|#^\\/:"]/.test(name)) return "A biome's name can't have any of [ ] | # ^ \\ / : \" in it.";
  const builtIn = builtInForPackName(name);
  if (builtIn) return `“${name.trim()}” is the built-in ${builtIn.label} biome – choose another name.`;
  return phraseProblem(phrase, [...catalogue.all, ...catalogue.space]);
}

// ── What the window shows ───────────────────────────────────────────────────

export interface BiomePick {
  id: string;
  label: string;
}

/** The biome menu: the built-ins (each "(your version)" where the user has one), the user's own, then space. */
export function biomePicks(catalogue: BiomeCatalogue): { heading: string; items: BiomePick[] }[] {
  const clashes = biomeClashes([...catalogue.all, ...catalogue.space]);
  const pick = (b: Biome): BiomePick => ({ id: biomeChoiceId(b), label: `${b.label}${biomeMark(b, clashes).suffix}` });
  const own = (b: Biome) => !!b.custom && !b.custom.overrides;
  return [
    { heading: "Built-in biomes", items: catalogue.all.filter((b) => !own(b)).map(pick) },
    { heading: "Your biomes", items: catalogue.all.filter(own).map(pick) },
    { heading: "Space", items: catalogue.space.map(pick) },
  ].filter((g) => g.items.length > 0);
}

/** The description a biome has when its note gives none: the built-in's, or "Based on …" for the user's own. */
export function defaultGuide(current: Biome, base: Biome): string {
  if (!current.custom) return current.guide;
  const replaced = current.custom.overrides ? builtInForPackName(current.custom.overrides) : undefined;
  return replaced?.guide ?? `Based on ${base.label}.`;
}

/** The lists of its own a note holds, for the line after a save. */
export const ownSectionCount = (content: string): number => parseBiomePackContent(content).sections.length;
