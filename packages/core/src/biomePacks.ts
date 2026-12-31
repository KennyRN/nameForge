// Biome packs (Land brief §9). No Obsidian imports.
//
// A biome pack starts from a base biome (built in, or another pack) and replaces whichever
// sections it lists; everything else comes from the base. Sections use the word-list format:
// `-` lines of comma-separated words with optional "(weight)" tags, word-list tables, and `//`
// pack lines. A section that matches its base as a set (word, weight and fuses, ignoring order) is
// the base's own, so `parse(biomeToText(b))` gives `b` back and saving keeps only real changes.

import { type Biome, type BiomeList, BIOMES, BRITAIN, findBiome, SPACE_BIOMES, TERRAIN_CHOICES, type Terrain, type Weighted, wordEntry } from "./biomes";
import { COLONIAL_DATA } from "./colonialShapes";
import { once } from "./tableData";
import type { NameWordEntry } from "./names/engine";
import { wordTable } from "./names/starterTemplates";
import { parseWordList, type PackLine } from "./packs/wordList";
import { PLACE_SHAPE_DATA } from "./placeShapes";

// ── Sections ────────────────────────────────────────────────────────────────

/** Biome lists in §9.3 order, with their headings and accepted aliases. */
export const LIST_SECTIONS: [BiomeList, string, string[]][] = [
  ["wildAnimals", "Wild animals", ["wild animal"]],
  ["birds", "Birds", ["bird"]],
  ["creatures", "Creatures", ["fish and other creatures"]],
  ["trees", "Trees", ["tree"]],
  ["plants", "Plants", ["wild plant"]],
  ["crops", "Crops", ["crop"]],
  ["livestock", "Livestock", ["domestic animal"]],
  ["lifeways", "Lifeways", []],
  ["sacred", "Sacred", []],
  ["materials", "Materials", []],
  ["ground", "Ground", ["soil or ground"]],
  ["resources", "Resources", ["resource"]],
  ["seasons", "Seasons", ["season"]],
];
export type TerrainPart = "land" | "water" | "short land" | "short water" | "shape groups" | "shape generics";

const norm = (s: string) => s.trim().toLowerCase();
export const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** One parsed section's lines. */
interface SectionContent {
  heading: string;
  words: Weighted[];
  /** Table rows, when the section has a table. */
  entries?: NameWordEntry[];
  packs: PackLine[];
}

export interface BiomePackFile {
  packName: string;
  /** A built-in id or a link to another pack ("[[Fen Country]]"). */
  basedOn: string;
  phrase?: string;
  universalWords: boolean;
  /** The note says so itself: `universal-words: true` turns them back on over a base without them. */
  universalWordsGiven?: boolean;
  setting: string;
  guide: string;
  sections: SectionContent[];
}

/** A `-` line's items, each with its own optional "(weight)": "egret (2), heron". */
export function weightedItems(text: string): Weighted[] {
  return text
    .split(",")
    .map((w) => w.trim())
    .filter((w) => w.length > 0)
    .map((item): Weighted => {
      const m = item.match(/^(.*?)\s*\((\d+(?:\.\d+)?)\)$/);
      return m ? [m[1].trim(), Number(m[2])] : [item, 1];
    });
}

function fusesOf(e: NameWordEntry): NameWordEntry["fuses"] {
  return e.fuses;
}

/** Parses a biome pack file: frontmatter, the guide (text before the first heading) and sections. */
export function parseBiomePackContent(content: string, fallbackName = "Biome"): BiomePackFile {
  const fm = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  const frontmatter = fm ? fm[1] : "";
  const field = (key: string) => frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1].trim().replace(/^['"]|['"]$/g, "") ?? "";
  const body = fm ? content.slice(fm[0].length) : content;
  const guideLines: string[] = [];
  const sections: SectionContent[] = [];
  let current: SectionContent | null = null;
  let tableLines: string[] = [];
  const flushTable = () => {
    if (current && tableLines.length > 0) {
      const rows = parseWordList(tableLines.join("\n")).unsectioned;
      current.entries = [
        ...(current.entries ?? []),
        ...rows.map((r) => ({
          modern: r.modern,
          ...(r.traditional ? { traditional: r.traditional } : {}),
          plural: r.plural,
          forms: r.combiningForms,
          fuses: r.fuses,
        })),
      ];
      current.words.push(...rows.map((r): Weighted => [r.modern, 1]));
    }
    tableLines = [];
  };
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = line.match(/^##\s+(.+?)\s*#*$/);
    if (heading) {
      flushTable();
      current = { heading: heading[1], words: [], packs: [] };
      sections.push(current);
      continue;
    }
    if (!current) {
      if (!/^#\s/.test(line)) guideLines.push(raw);
      continue;
    }
    if (line.startsWith("|")) {
      tableLines.push(line);
      continue;
    }
    flushTable();
    const bullet = line.match(/^[-*+]\s+(.+)$/);
    if (bullet) current.words.push(...weightedItems(bullet[1]));
    const pack = line.match(/^\/\/\s*(.+)$/);
    if (pack) {
      const parsed = parseWordList(`// ${pack[1]}`).unsectionedPacks[0];
      if (parsed) current.packs.push(parsed);
    }
  }
  flushTable();
  const universal = field("universal-words");
  return {
    packName: field("packName") || fallbackName,
    basedOn: field("based-on") || "temperate",
    ...(field("phrase") ? { phrase: field("phrase") } : {}),
    universalWords: universal !== "false",
    ...(universal ? { universalWordsGiven: true } : {}),
    setting: field("setting"),
    guide: guideLines.join("\n").trim(),
    sections,
  };
}

// ── Applying a pack to its base ─────────────────────────────────────────────

export const groupIds = once(() => new Map<string, string>([
  ...PLACE_SHAPE_DATA.groups.flatMap((g) => [[norm(g.id), g.id] as const, [norm(g.label), g.id] as const]),
  ...COLONIAL_DATA.groups.flatMap((g) => [[norm(g.id), g.id] as const, ...(g.label ? [[norm(g.label), g.id] as const] : [])]),
]));

/** "{Terrain}: land", "Coasts – short water" → terrain token and part. */
export function terrainHeading(heading: string): { terrain: string; part: TerrainPart } | null {
  const m = heading.match(/^(.+?)\s*[:\-–]\s*(land|water|short land|short water|shape groups|shape generics)$/i);
  return m ? { terrain: m[1].trim(), part: m[2].toLowerCase() as TerrainPart } : null;
}

/** A terrain token → its id: a built-in label or id, or a custom terrain's name. */
export function terrainId(token: string, custom: readonly Terrain[]): string | undefined {
  const t = norm(token);
  const builtIn = TERRAIN_CHOICES.find((x) => x.id !== "any" && (norm(x.id) === t || norm(x.label) === t));
  if (builtIn) return builtIn.id;
  return custom.find((x) => norm(x.label) === t || x.id === kebab(token))?.id;
}

export const key = (words: Weighted[]) => words.map(([w, n]) => `${norm(w)}|${n}`).sort().join("\n");
const entryKey = (entries: NameWordEntry[]) => entries.map((e) => `${norm(e.modern)}|1|${fusesKey(fusesOf(e))}`).sort().join("\n");
/** Fuses as a word-list table writes them (number-fused reads back as yes). */
function fusesKey(f: NameWordEntry["fuses"]): string {
  return f === "no" || f === "number-spaced" || f === "mile" ? "no" : f === "traditional-only" ? "traditional-only" : "yes";
}
export const recordKey = (r: Record<string, number>) => Object.entries(r).map(([k, v]) => `${k}|${v}`).sort().join("\n");

/**
 * Applies a parsed pack onto its base biome. Sections equal to the base's (as sets) keep the
 * base's own; unknown headings and terrains without weights are reported.
 */
export function applyBiomePack(base: Biome, pack: BiomePackFile, path?: string): { biome: Biome; problems: string[] } {
  const problems: string[] = [];
  const b: Biome = {
    ...base,
    land: { ...base.land },
    water: { ...base.water },
    short: { land: { ...base.short.land }, water: { ...base.short.water } },
    shapeMultipliers: { groups: { ...base.shapeMultipliers.groups }, generics: { ...base.shapeMultipliers.generics } },
    ...(base.entries ? { entries: { ...base.entries } } : {}),
    // Copies: a pack's own terrain shapes are written onto these, and must never reach the base's.
    ...(base.customTerrains ? { customTerrains: base.customTerrains.map((t) => ({ ...t, shapeMultipliers: { groups: { ...t.shapeMultipliers.groups }, generics: { ...t.shapeMultipliers.generics } } })) } : {}),
  };
  if (path) {
    b.id = `pack:${path}`;
    b.custom = { path, base: base.custom?.path ?? base.id };
    b.label = pack.packName;
    b.phrase = pack.phrase ?? (/^the\b/i.test(pack.packName) ? pack.packName : `the ${pack.packName.toLowerCase()}`);
    b.guide = pack.guide || `Based on ${base.label}.`;
  } else {
    if (pack.phrase) b.phrase = pack.phrase;
    if (pack.guide) b.guide = pack.guide;
  }
  if (!pack.universalWords) b.universalWords = false;
  else if (pack.universalWordsGiven && base.universalWords === false) delete b.universalWords;
  const packLines = { ...(base.packLines ?? {}) } as Record<string, PackLine[]>;

  // Terrain weights first, so custom terrains are known to the terrain sections.
  const weightsSection = pack.sections.find((s) => ["terrain weights", "terrains"].includes(norm(s.heading)));
  if (weightsSection) {
    const weights: Record<string, number> = {};
    const custom: Terrain[] = [];
    for (const [name, w] of weightsSection.words) {
      const id = terrainId(name, []);
      if (id) weights[id] = w;
      else {
        // A terrain the base already has keeps its id, phrase and shapes; only its weight is given here.
        const inherited = b.customTerrains?.find((t) => norm(t.label) === norm(name) || t.id === kebab(name));
        const cid = inherited?.id ?? kebab(name);
        custom.push(inherited ?? { id: cid, label: name, phrase: `the ${name.toLowerCase()}`, shapeMultipliers: { groups: {}, generics: {} } });
        weights[cid] = w;
      }
    }
    if (recordKey(weights) !== recordKey(Object.fromEntries(Object.entries(base.terrainWeights).filter(([, w]) => w > 0)))) {
      b.terrainWeights = Object.fromEntries(TERRAIN_CHOICES.filter((t) => t.id !== "any").map((t) => [t.id, weights[t.id] ?? 0]));
      for (const t of custom) b.terrainWeights[t.id] = weights[t.id];
      if (custom.length > 0) b.customTerrains = custom;
      else delete b.customTerrains;
    }
  }
  const customTerrains = b.customTerrains ?? [];

  for (const section of pack.sections) {
    const h = norm(section.heading);
    if (section === weightsSection) continue;
    const list = LIST_SECTIONS.find(([, heading, aliases]) => norm(heading) === h || aliases.includes(h));
    if (list) {
      const [id] = list;
      // A listed section replaces the base's whole list, its `//` lines included.
      if (section.packs.length > 0) packLines[id] = section.packs;
      else delete packLines[id];
      const baseEntries = base.entries?.[id];
      if (section.entries) {
        if (!baseEntries || entryKey(section.entries) !== entryKey(baseEntries)) {
          b.entries = { ...(b.entries ?? {}), [id]: section.entries };
          b[id] = section.entries.map((e): Weighted => [e.modern, 1]);
        }
      } else if (key(section.words) !== key(base[id])) {
        b[id] = section.words;
        if (b.entries?.[id]) {
          const { [id]: _dropped, ...rest } = b.entries;
          b.entries = rest;
        }
      }
      continue;
    }
    if (h === "shape groups" || h === "shape generics") {
      const record = Object.fromEntries(section.words.map(([w, n]) => [h === "shape groups" ? (groupIds().get(norm(w)) ?? w) : w, n]));
      const target = h === "shape groups" ? "groups" : "generics";
      if (recordKey(record) !== recordKey(base.shapeMultipliers[target])) b.shapeMultipliers[target] = record;
      continue;
    }
    const th = terrainHeading(section.heading);
    if (!th) {
      problems.push(`Unknown heading “${section.heading}”.`);
      continue;
    }
    const tid = terrainId(th.terrain, customTerrains);
    if (!tid) {
      problems.push(`“${th.terrain}” has words but no weight in Terrain weights.`);
      continue;
    }
    if (th.part === "land" || th.part === "water") {
      const side = b[th.part];
      const own = (base[th.part][tid] ?? []).map(([w, n]): Weighted => [w, n]);
      if (key(section.words) !== key(own)) side[tid] = section.words;
    } else if (th.part === "short land" || th.part === "short water") {
      const kind = th.part === "short land" ? "land" : "water";
      if (base.terrainTags) {
        // `-` lines (or none) are plain words: a table is only needed for their older forms.
        const own = section.entries ?? section.words.map(([w]) => wordEntry(w));
        // Britain-based: tagged built-ins. Equal as a set keeps the base's entries and tags.
        const listKey = kind === "land" ? "shortLand" : "shortWater";
        const baseTagged = (base.entries?.[listKey] ?? []).filter((e) => base.terrainTags![e.modern]?.includes(tid));
        if (entryKey(own) !== entryKey(baseTagged)) {
          b.terrainTags = { ...b.terrainTags };
          const entries = [...(b.entries?.[listKey] ?? [])];
          for (const e of own) {
            if (!entries.some((x) => norm(x.modern) === norm(e.modern))) entries.push(e);
            b.terrainTags[e.modern] = [...new Set([...(b.terrainTags[e.modern] ?? []), tid])];
          }
          for (const e of baseTagged) {
            if (!own.some((x) => norm(x.modern) === norm(e.modern))) {
              b.terrainTags[e.modern] = (b.terrainTags[e.modern] ?? []).filter((t) => t !== tid);
            }
          }
          b.entries = { ...(b.entries ?? {}), [listKey]: entries };
        }
      } else if (key(section.words) !== key(base.short[kind][tid] ?? [])) {
        b.short[kind][tid] = section.words;
      }
    } else {
      // A custom terrain's shape multipliers (built-in terrains keep §2.7).
      const custom = customTerrains.find((t) => t.id === tid);
      if (!custom) continue;
      const record = Object.fromEntries(section.words.map(([w, n]) => [th.part === "shape groups" ? (groupIds().get(norm(w)) ?? w) : w, n]));
      custom.shapeMultipliers = { ...custom.shapeMultipliers, [th.part === "shape groups" ? "groups" : "generics"]: record };
    }
  }
  if (Object.keys(packLines).length > 0) b.packLines = packLines;
  else delete b.packLines;
  for (const [, heading] of LIST_SECTIONS) {
    const s = pack.sections.find((x) => norm(x.heading) === norm(heading));
    if (s && s.words.length === 0 && s.packs.length === 0) problems.push(`“${heading}” is empty.`);
  }
  for (const t of Object.keys(b.terrainWeights).filter((t) => b.terrainWeights[t] > 0)) {
    const has = (b.land[t]?.length ?? 0) + (b.water[t]?.length ?? 0) + (b.short.land[t]?.length ?? 0) + (b.short.water[t]?.length ?? 0);
    if (has === 0 && customTerrains.some((c) => c.id === t)) problems.push(`“${customTerrains.find((c) => c.id === t)!.label}” has a weight but no words.`);
  }
  return { biome: b, problems };
}

/** Parses a self-contained pack (its base must be built in). */
export function parseBiomePack(content: string): Biome {
  const pack = parseBiomePackContent(content);
  const base = findBiome(pack.basedOn) ?? BIOMES.find((x) => x.id === "temperate")!;
  return applyBiomePack(base, pack).biome;
}

// ── Writing ─────────────────────────────────────────────────────────────────

export const fmt = (n: number) => String(Number(n.toFixed(6)));
/** `-` lines, 8 words to a line, "(weight)" where it isn't 1 (or always, for lifeways). */
export function lines(words: Weighted[], alwaysWeights = false): string {
  const items = words.map(([w, n]) => (alwaysWeights || n !== 1 ? `${w} (${fmt(n)})` : w));
  const out: string[] = [];
  for (let i = 0; i < items.length; i += 8) out.push(`- ${items.slice(i, i + 8).join(", ")}`);
  return out.join("\n");
}
export const terrainName = (id: string, custom: readonly Terrain[]) => TERRAIN_CHOICES.find((t) => t.id === id)?.label ?? custom.find((t) => t.id === id)?.label ?? id;

/** The sections of a biome as pack text (§9.4), in §9.3 order, without universal words. */
export function biomeSections(b: Biome): { heading: string; body: string }[] {
  const custom = b.customTerrains ?? [];
  const out: { heading: string; body: string }[] = [];
  const terrains = [...TERRAIN_CHOICES.filter((t) => t.id !== "any").map((t) => t.id), ...custom.map((t) => t.id)];
  out.push({
    heading: "Terrain weights",
    body: lines(terrains.filter((t) => (b.terrainWeights[t] ?? 0) > 0).map((t): Weighted => [terrainName(t, custom), b.terrainWeights[t]]), true),
  });
  for (const t of terrains) {
    if ((b.terrainWeights[t] ?? 0) <= 0) continue;
    const name = terrainName(t, custom);
    if (b.land[t]?.length) out.push({ heading: `${name}: land`, body: lines(b.land[t]) });
    if (b.water[t]?.length) out.push({ heading: `${name}: water`, body: lines(b.water[t]) });
    for (const kind of ["land", "water"] as const) {
      if (b.terrainTags) {
        const entries = (b.entries?.[kind === "land" ? "shortLand" : "shortWater"] ?? []).filter((e) => b.terrainTags![e.modern]?.includes(t));
        if (entries.length) out.push({ heading: `${name}: short ${kind}`, body: wordTable(entries) });
      } else if (b.short[kind][t]?.length) out.push({ heading: `${name}: short ${kind}`, body: lines(b.short[kind][t]) });
    }
    const c = custom.find((x) => x.id === t);
    if (c && Object.keys(c.shapeMultipliers.groups).length) out.push({ heading: `${name}: shape groups`, body: lines(Object.entries(c.shapeMultipliers.groups), true) });
    if (c && Object.keys(c.shapeMultipliers.generics).length) out.push({ heading: `${name}: shape generics`, body: lines(Object.entries(c.shapeMultipliers.generics), true) });
  }
  for (const [id, heading] of LIST_SECTIONS) {
    const entries = b.entries?.[id];
    const packLines = (b.packLines?.[id] ?? []).map((p) => `// ${p.pack}${p.weight !== 1 ? ` (${fmt(p.weight)})` : ""}`).join("\n");
    const body = entries ? wordTable(entries) : lines(b[id], id === "lifeways");
    out.push({ heading, body: [body, packLines].filter(Boolean).join("\n") });
  }
  out.push({ heading: "Shape groups", body: lines(Object.entries(b.shapeMultipliers.groups), true) });
  out.push({ heading: "Shape generics", body: lines(Object.entries(b.shapeMultipliers.generics), true) });
  return out;
}

/** The whole biome as pack text, with frontmatter (§9.4). */
export function biomeToText(b: Biome, basedOn = b.custom ? `[[${b.custom.base}]]` : b.id): string {
  const front = ["---", "type: biome", `packName: ${b.label}`, "setting: ", `based-on: "${basedOn}"`, `phrase: ${b.phrase}`];
  if (b.universalWords === false) front.push("universal-words: false");
  front.push("---");
  const sections = biomeSections(b).map((s) => `## ${s.heading}\n\n${s.body}`);
  return `${front.join("\n")}\n\n${b.guide}\n\n${sections.join("\n\n")}\n`;
}

// ── Resolving a folder of packs (§9.5) ─────────────────────────────────────

export interface BiomePackSource {
  path: string;
  content: string;
}

/**
 * Wizard retirement brief §5.2: the built-in a pack name replaces. The match is on the built-in's
 * label or id, ignoring case, surrounding spaces and a trailing ".md": "Temperate", "boreal" and
 * "Northern forest and tundra" all match, and Britain answers to "Britain" and "British". Space
 * biomes count: the Biome tab can start from one.
 */
export function builtInForPackName(name: string): Biome | undefined {
  const key = norm(name).replace(/\.md$/, "").trim();
  if (!key) return undefined;
  return [BRITAIN, ...BIOMES, ...SPACE_BIOMES].find((b) => norm(b.id) === key || norm(b.label) === key);
}

/**
 * Resolves every pack's base chain (depth 5) and merges it; loops and missing bases fall back to
 * temperate. `bases` is what each pack, by path, was merged onto.
 */
export function resolveBiomePacks(files: readonly BiomePackSource[]): { biomes: Biome[]; problems: string[]; bases: Map<string, Biome> } {
  const parsed = new Map(files.map((f) => [f.path, parseBiomePackContent(f.content, f.path.replace(/^.*\//, "").replace(/\.md$/, ""))]));
  const byName = new Map([...parsed].map(([path, p]) => [norm(p.packName), path]));
  // §5.2: a pack named like a built-in replaces it. Two packs claiming one: the first by path wins; the other is an ordinary pack.
  const problems: string[] = [];
  const overrideOf = new Map<string, Biome>();
  for (const path of [...parsed.keys()].sort()) {
    const builtIn = builtInForPackName(parsed.get(path)!.packName);
    if (!builtIn) continue;
    const taken = [...overrideOf].find(([, b]) => b.id === builtIn.id);
    if (taken) {
      problems.push(`Biome pack “${parsed.get(path)!.packName}” (${path}) also claims the built-in ${builtIn.label} biome; “${taken[0]}” is used, so this one is listed as its own biome.`);
      continue;
    }
    overrideOf.set(path, builtIn);
  }
  const done = new Map<string, Biome>();
  const bases = new Map<string, Biome>();
  const temperate = BIOMES.find((b) => b.id === "temperate")!;
  const resolve = (path: string, seen: string[]): Biome => {
    const cached = done.get(path);
    if (cached) return cached;
    const pack = parsed.get(path)!;
    const link = pack.basedOn.match(/^\[\[([^\]|]+)/)?.[1];
    const replaces = overrideOf.get(path);
    let base: Biome | undefined;
    if (link) {
      // "[[Desert]]" is the user's version of Desert where there is one, else the built-in; a path matches by whole folder and
      // file names, so "Cold Desert.md" is never taken for it.
      const builtIn = builtInForPackName(link);
      const target = link.trim().replace(/\.md$/i, "");
      const basePath =
        byName.get(norm(link)) ??
        (builtIn ? [...overrideOf].find(([, b]) => b.id === builtIn.id)?.[0] : [...parsed.keys()].find((p) => `/${p.replace(/\.md$/, "")}`.endsWith(`/${target}`)));
      // A pack that replaces a built-in and is based on itself by name is based on the real built-in (§5.2).
      if (replaces && basePath === path) base = replaces;
      else if (basePath && !seen.includes(basePath) && seen.length < 5) base = resolve(basePath, [...seen, path]);
      else if (!basePath) base = builtIn;
    } else {
      base = pack.basedOn === "britain" ? BRITAIN : findBiome(pack.basedOn);
    }
    if (!base) {
      problems.push(`Biome pack “${pack.packName}” can't find its base “${link ?? pack.basedOn}”; using temperate woodland.`);
      base = temperate;
    }
    bases.set(path, base);
    const applied = applyBiomePack(base, pack, path);
    let biome = applied.biome;
    if (replaces) {
      // It takes the built-in's id, label and place; its phrase is its own if it gives one.
      biome = { ...biome, id: replaces.id, label: replaces.label, phrase: pack.phrase ?? replaces.phrase, guide: pack.guide || replaces.guide, custom: { ...biome.custom!, overrides: replaces.id } };
    }
    problems.push(...applied.problems.map((p) => `${pack.packName}: ${p}`));
    done.set(path, biome);
    return biome;
  };
  const biomes = [...parsed.keys()].map((p) => resolve(p, []));
  return { biomes: biomes.sort((a, b) => a.label.localeCompare(b.label)), problems, bases };
}

export function isBiomePackContent(content: string): boolean {
  const fm = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  return !!fm && /^type:\s*["']?biome["']?\s*$/m.test(fm[1]);
}
