// Name parser utilities

import { buildWeightedCorpus, extractNamesFromMarkdown, MixSourceCorpus } from "./markov";
import {
  allSectionedNames,
  mergeSectionedNames,
  parseNameSections,
  type SectionedNames,
  type SectionRequest,
  selectSectionNames,
  serialiseNameSections,
} from "./packs/sections";
import { mergeWordLists, parseWordList, type WordList } from "./packs/wordList";
import {
  type CompoundGenerator,
  type CompoundPart,
  type CompoundPartGenerator,
  type CompoundUse,
  parseCompoundBody,
  parseCompoundGenerator,
  parseCompoundPartGenerators,
  parseCompoundUse,
  serialiseCompoundPart,
} from "./packs/compound";
import { mixPlacePartKeys, parsePlacePartKeys, type PlacePartKeys, placePartKeys, placePartLines } from "./packs/placeParts";

export type PlaceGenerator = "breakdown" | "list" | "compound";

/** Place generators brief §0.1: missing or unknown means breakdown. */
export function parsePlaceGenerator(raw: string | undefined): PlaceGenerator {
  const v = (raw ?? "").trim().replace(/^['"]|['"]$/g, "");
  return v === "list" || v === "compound" ? v : "breakdown";
}

/** People compound packs and compound place packs: both hold parts. */
export function isCompoundPack(p: { packType: string; placeGenerator?: PlaceGenerator }): boolean {
  return p.packType === "compoundPack" || (p.packType === "placePack" && p.placeGenerator === "compound");
}

export interface ParsedName {
  original: string;
  parts: string[];
  pattern: string;
}

export interface MixSourceRef {
  packName: string;
  weight: number;
}

/** Place packs also carry the four fixed-part keys (Place fixed parts brief §5). */
export interface NamesFileData extends PlacePartKeys {
  packName: string;
  names: string[];
  packType: "breakdownPack" | "listPack" | "compoundPack" | "placePack" | "mixPack";
  compoundParts?: 2 | 3;
  compoundGenerator?: CompoundGenerator;
  compoundJoining?: "joined" | "spaced";
  /** Place generators brief §1: a place pack's generator (`breakdown` when missing or unknown). */
  placeGenerator?: PlaceGenerator;
  /** Every name in each part (Compound brief §3.2: kept for callers that ignore titles). */
  parts?: string[][];
  /** Each part's names and `##` titles (`# Part N` layout); old packs have no titles. */
  compoundPartData?: CompoundPart[];
  /** Compound brief §3.1: how often each part is used (`all` when missing). */
  compoundPartUse?: CompoundUse[];
  /** Compound brief §3.1: each part's generator, read only when the pack's generator is combined. */
  compoundPartGenerators?: CompoundPartGenerator[];
  mixSources?: MixSourceRef[];
  /** The fictional world/setting this pack belongs to. Reserved for future use; blank by default. */
  setting: string;
  /** List and Breakdown packs with `##` headings (§10); absent for packs without headings. */
  sectioned?: SectionedNames;
  /** `template: true` — hidden from the generate view, offered when creating packs (§7). */
  template?: boolean;
  /** `template-of: "[[Template]]"` — the link target, without brackets. */
  templateOf?: string;
}

export interface MixPackIndexEntry {
  path: string;
  parsed: NamesFileData;
  /** Set when the pack's template couldn't be applied (§7); generation stops with this message. */
  templateError?: string;
}

const PACK_TYPES = ["breakdownPack", "listPack", "compoundPack", "placePack", "mixPack"] as const;

function isPackType(value: string): value is NamesFileData["packType"] {
  return (PACK_TYPES as readonly string[]).includes(value);
}

export function parseName(name: string): ParsedName {
  const normalized = name.trim();
  const parts = normalized.split(/\s+/);
  const pattern = parts.map((part) => {
    return part.split("").map((char) => {
      if (/[aeiou]/i.test(char)) return "V";
      if (/[^a-z]/i.test(char)) return char;
      return "C";
    }).join("");
  }).join(" ");

  return {
    original: normalized,
    parts,
    pattern,
  };
}

export function namesToPattern(names: string[]): string[] {
  return names.map((name) => parseName(name).pattern);
}

/**
 * The pack name from a `# Name` line: the first H1 that isn't a compound `# Part N` heading.
 * Undefined when the text has none.
 */
export function packNameFromBody(text: string): string | undefined {
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.trim().match(/^#\s+(.+?)\s*#*$/);
    if (m && !/^Part\s*[123]$/i.test(m[1])) return m[1].trim();
  }
  return undefined;
}

export function isValidNamePackContent(content: string): boolean {
  const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  if (!frontmatterMatch) {
    return false;
  }

  const frontmatter = frontmatterMatch[1];
  // The name is a `# Name` line, or `packName:` when the body has none.
  const hasName = /^packName:\s*(.+)$/m.test(frontmatter) || packNameFromBody(content.slice(frontmatterMatch[0].length)) !== undefined;
  return /^type:\s*namePack\s*$/m.test(frontmatter) && hasName;
}

export function parseNamesFileContent(content: string): NamesFileData {
  const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  let packName = "nameForge";
  let body = content;
  let packType: NamesFileData["packType"] = "breakdownPack";
  let setting = "";
  let templateFields: { template?: boolean; templateOf?: string } = {};
  let placeParts: PlacePartKeys = {};

  if (frontmatterMatch) {
    const frontmatter = frontmatterMatch[1];
    const packMatch = frontmatter.match(/^packName:\s*(.+)$/m);
    if (packMatch) {
      packName = packMatch[1].trim().replace(/^['"]|['"]$/g, "");
    }

    const packTypeMatch = frontmatter.match(/^packType:\s*(.+)$/m);
    if (packTypeMatch) {
      const rawPackType = packTypeMatch[1].trim().replace(/^['"]|['"]$/g, "");
      if (isPackType(rawPackType)) {
        packType = rawPackType;
      }
    }

    const settingMatch = frontmatter.match(/^setting:\s*(.*)$/m);
    if (settingMatch) {
      setting = settingMatch[1].trim().replace(/^['"]|['"]$/g, "");
    }
    templateFields = parseTemplateFields(frontmatter);

    body = content.slice(frontmatterMatch[0].length);
    // A `# Name` line is the pack name; `packName:` is used when there isn't one.
    packName = packNameFromBody(body) ?? packName;

    // Place generators brief §1: `placeGenerator` on place packs; a compound place pack reads as a compound.
    const placeGenerator = packType === "placePack" ? parsePlaceGenerator(frontmatter.match(/^placeGenerator:\s*(.*)$/m)?.[1]) : undefined;
    if (packType === "placePack") placeParts = parsePlacePartKeys(frontmatter);

    if (packType === "compoundPack" || placeGenerator === "compound") {
      const compoundPartsMatch = frontmatter.match(/^compoundParts:\s*(.+)$/m);
      const compoundParts = compoundPartsMatch && compoundPartsMatch[1].trim() === "3" ? 3 : 2;

      const compoundGenerator = parseCompoundGenerator(frontmatter.match(/^compoundGenerator:\s*(.+)$/m)?.[1]);

      const compoundJoiningMatch = frontmatter.match(/^compoundJoining:\s*(.+)$/m);
      const compoundJoining = compoundJoiningMatch && compoundJoiningMatch[1].trim().replace(/^['"]|['"]$/g, "") === "spaced" ? "spaced" : "joined";

      // Compound brief §3.2: `# Part N` parts with `##` titles, or the old `## Part N` split.
      const partData = parseCompoundBody(body, compoundParts);
      const partUse = parseCompoundUse(frontmatter.match(/^compoundPartUse:\s*(.*)$/m)?.[1], compoundParts);
      const partGenerators =
        compoundGenerator === "combined"
          ? parseCompoundPartGenerators(frontmatter.match(/^compoundPartGenerators:\s*(.*)$/m)?.[1], compoundParts)
          : undefined;

      return {
        packName,
        names: [],
        packType,
        compoundParts,
        compoundGenerator,
        compoundJoining,
        parts: partData.map((p) => p.names),
        compoundPartData: partData,
        compoundPartUse: partUse,
        ...(partGenerators ? { compoundPartGenerators: partGenerators } : {}),
        ...(placeGenerator ? { placeGenerator } : {}),
        ...placeParts,
        setting,
        ...templateFields,
      };
    }

    if (packType === "mixPack") {
      return {
        packName,
        names: [],
        packType,
        mixSources: parseMixSourceLines(body),
        setting,
        ...templateFields,
      };
    }
  }

  const sectioned = packType === "listPack" || packType === "breakdownPack" || packType === "placePack" ? parseNameSections(body) : null;
  const placeGenerator = packType === "placePack" && frontmatterMatch ? parsePlaceGenerator(frontmatterMatch[1].match(/^placeGenerator:\s*(.*)$/m)?.[1]) : undefined;
  return {
    packName,
    names: extractNamesFromMarkdown(body),
    packType,
    ...(placeGenerator ? { placeGenerator } : {}),
    ...placeParts,
    setting,
    ...(sectioned ? { sectioned } : {}),
    ...templateFields,
  };
}

/** Reads `template:` and `template-of:` from frontmatter text (any pack type). */
export function parseTemplateFields(frontmatter: string): { template?: boolean; templateOf?: string } {
  const out: { template?: boolean; templateOf?: string } = {};
  if (/^template:\s*["']?true["']?\s*$/im.test(frontmatter)) out.template = true;
  const link = frontmatter.match(/^template-of:\s*(.*)$/m);
  if (link) {
    const target = link[1].trim().replace(/^['"]|['"]$/g, "").replace(/^\[\[|\]\]$/g, "").split("|")[0].trim();
    if (target) out.templateOf = target;
  }
  return out;
}

/**
 * §7 checks, then the merge. `template` is undefined when the link didn't resolve. A missing
 * template, a template that itself has a template, a derived pack marked as a template, or a
 * different pack type stops generation with a message naming the template.
 */
export function applyTemplate(
  derived: NamesFileData,
  template: NamesFileData | undefined,
): { parsed: NamesFileData; error?: string } {
  if (!derived.templateOf) return { parsed: derived };
  const name = derived.templateOf;
  if (derived.template) return { parsed: derived, error: `“${derived.packName}” is a template, so it can't use template-of.` };
  if (!template) return { parsed: derived, error: `Template “${name}” is missing.` };
  if (template.templateOf) return { parsed: derived, error: `Template “${name}” has its own template; only one level is allowed.` };
  if (template.packType !== derived.packType) return { parsed: derived, error: `Template “${name}” is a different pack type.` };
  return { parsed: mergeWithTemplate(derived, template) };
}

/**
 * Applies a template to a derived pack (§7). Each list, section or subsection the derived pack
 * leaves empty comes from the template; anything it has replaces the template's whole.
 */
export function mergeWithTemplate(derived: NamesFileData, template: NamesFileData): NamesFileData {
  // A pack's own fixed-part keys win; any it doesn't set come from the template.
  const merged: NamesFileData = { ...derived, ...placePartKeys(template), ...placePartKeys(derived) };
  if (isCompoundPack(derived)) {
    const count = derived.compoundParts ?? template.compoundParts ?? 2;
    merged.parts = Array.from({ length: count }, (_, i) => {
      const own = derived.parts?.[i] ?? [];
      return own.length > 0 ? own : template.parts?.[i] ?? [];
    });
    // A part's titles travel with its names.
    merged.compoundPartData = Array.from({ length: count }, (_, i) => {
      const own = derived.parts?.[i] ?? [];
      const from = own.length > 0 ? derived : template;
      return from.compoundPartData?.[i] ?? { names: merged.parts![i] };
    });
    return merged;
  }
  if (derived.packType === "mixPack") {
    merged.mixSources = (derived.mixSources ?? []).length > 0 ? derived.mixSources : template.mixSources;
    return merged;
  }
  const asSections = (p: NamesFileData): SectionedNames => p.sectioned ?? { unsectioned: p.names, sections: [] };
  const sectioned = mergeSectionedNames(asSections(derived), asSections(template));
  merged.names = allSectionedNames(sectioned);
  if (sectioned.sections.length > 0) merged.sectioned = sectioned;
  else delete merged.sectioned;
  return merged;
}

export function createNamesFileContent(
  packName: string,
  names: string[],
  packType: NamesFileData["packType"] = "breakdownPack",
  options: { templateOf?: string; sectioned?: SectionedNames; placeGenerator?: PlaceGenerator; placeParts?: PlacePartKeys } = {},
): string {
  const safePackName = (packName || "").trim().replace(/\s+/g, " ");
  const templateLine = options.templateOf ? `template-of: "[[${options.templateOf}]]"\n` : "";
  const body = options.sectioned ? serialiseNameSections(options.sectioned) : names.join("\n");
  // Place generators brief §1.1: written only when it isn't breakdown.
  const placeLine = packType === "placePack" && options.placeGenerator && options.placeGenerator !== "breakdown" ? `placeGenerator: ${options.placeGenerator}\n` : "";
  const partLines = packType === "placePack" ? placePartLines(options.placeParts ?? {}) : "";
  return `---\ntype: namePack\npackType: ${packType}\n${placeLine}${partLines}packName: ${safePackName}\nsetting: \n${templateLine}---\n\n# ${safePackName}\n\n${body}\n`;
}

/**
 * Compound brief §3.3: the `# Part N` layout, each part's titles and names as typed. The part-use
 * and per-part generator keys are written only when they differ from the defaults.
 */
export function createCompoundNamesFileContent(
  packName: string,
  parts: (string[] | CompoundPart)[],
  generator: CompoundGenerator,
  joining: "joined" | "spaced",
  templateOf?: string,
  options: { partUse?: CompoundUse[]; partGenerators?: CompoundPartGenerator[]; place?: boolean; placeParts?: PlacePartKeys } = {},
): string {
  const safePackName = (packName || "").trim().replace(/\s+/g, " ");
  const templateLine = templateOf ? `template-of: "[[${templateOf}]]"\n` : "";
  const partsSections = parts
    .map((part, index) => {
      const text = serialiseCompoundPart(part);
      return text ? `# Part ${index + 1}\n\n${text}` : `# Part ${index + 1}`;
    })
    .join("\n\n");
  const use = parts.map((_, i) => options.partUse?.[i] ?? "all");
  const useLine = use.some((u) => u !== "all") ? `compoundPartUse: ${use.join(", ")}\n` : "";
  const gens = parts.map((_, i) => options.partGenerators?.[i] ?? "breakdown");
  const gensLine = generator === "combined" && gens.some((g) => g !== "breakdown") ? `compoundPartGenerators: ${gens.join(", ")}\n` : "";

  // Place generators brief §1.2: a compound place pack keeps `packType: placePack`.
  const typeLines = options.place ? "packType: placePack\nplaceGenerator: compound" : "packType: compoundPack";
  const partLines = options.place ? placePartLines(options.placeParts ?? {}) : "";
  return `---\ntype: namePack\n${typeLines}\ncompoundParts: ${parts.length}\ncompoundGenerator: ${generator}\ncompoundJoining: ${joining}\n${useLine}${gensLine}${partLines}packName: ${safePackName}\nsetting: \n${templateLine}---\n\n# ${safePackName}\n\n${partsSections}\n`;
}

export function createMixNamesFileContent(packName: string, sources: MixSourceRef[], templateOf?: string): string {
  const safePackName = (packName || "").trim().replace(/\s+/g, " ");
  const templateLine = templateOf ? `template-of: "[[${templateOf}]]"\n` : "";
  const sourceLines = sources
    .map((source) => `- [[${source.packName}]] ${formatMixWeight(source.weight)}`)
    .join("\n");

  return `---\ntype: namePack\npackType: mixPack\npackName: ${safePackName}\nsetting: \n${templateLine}---\n\n## Sources\n\n${sourceLines}\n`;
}

function formatMixWeight(weight: number): string {
  if (!Number.isFinite(weight) || weight <= 0) return "1";
  return Number.isInteger(weight) ? String(weight) : String(weight);
}

function parseMixSourceLines(body: string): MixSourceRef[] {
  const headingMatch = body.match(/^##\s*Sources\s*$/im);
  if (!headingMatch || headingMatch.index === undefined) {
    return [];
  }

  const afterHeading = body.slice(headingMatch.index + headingMatch[0].length);
  const nextHeading = afterHeading.search(/^##\s+/m);
  const section = nextHeading >= 0 ? afterHeading.slice(0, nextHeading) : afterHeading;
  const sources: MixSourceRef[] = [];

  for (const line of section.split(/\r?\n/)) {
    const parsed = parseMixSourceLine(line);
    if (parsed) sources.push(parsed);
  }

  return sources;
}

export function parseMixSourceLine(line: string): MixSourceRef | null {
  const trimmed = line
    .trim()
    .replace(/^[-*+]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();
  if (!trimmed || trimmed.startsWith("#")) return null;

  const wikiMatch = trimmed.match(/^\[\[([^\]]+)\]\]\s*(.*)$/);
  if (wikiMatch) {
    return {
      packName: mixLinkTargetToPackName(wikiMatch[1]),
      weight: parseMixWeightTail(wikiMatch[2]),
    };
  }

  const pipeMatch = trimmed.match(/^(.+?)\s*\|\s*(.*)$/);
  if (pipeMatch && pipeMatch[1].trim()) {
    return {
      packName: stripMixPackSuffix(pipeMatch[1].trim()),
      weight: parseMixWeightTail(pipeMatch[2]),
    };
  }

  const trailingNum = trimmed.match(/^(.*?)\s+(\d+(?:\.\d+)?)\s*%?\s*$/);
  if (trailingNum && trailingNum[1].trim()) {
    return {
      packName: stripMixPackSuffix(trailingNum[1].trim()),
      weight: parseMixWeightTail(trailingNum[2]),
    };
  }

  return { packName: stripMixPackSuffix(trimmed), weight: 1 };
}

function mixLinkTargetToPackName(target: string): string {
  const pipe = target.indexOf("|");
  const raw = (pipe >= 0 ? target.slice(0, pipe) : target).split("#")[0].trim();
  return stripMixPackSuffix(raw.split("/").pop() || raw);
}

function stripMixPackSuffix(value: string): string {
  return value.replace(/\.md$/i, "").trim();
}

function parseMixWeightTail(tail: string): number {
  const match = tail.trim().match(/^(\d+(?:\.\d+)?)\s*%?$/);
  if (!match) return 1;
  const value = Number(match[1]);
  return Number.isFinite(value) && value > 0 ? value : 1;
}

export function findPackInIndex(index: MixPackIndexEntry[], ref: string): MixPackIndexEntry | undefined {
  const normalized = stripMixPackSuffix(ref.trim());
  if (!normalized) return undefined;
  const fileName = normalized.split("/").pop() || normalized;

  return index.find((entry) => {
    if (entry.parsed.packName === normalized || entry.parsed.packName === fileName) {
      return true;
    }
    const entryFile = entry.path.split("/").pop()?.replace(/\.md$/i, "") || "";
    if (entryFile === fileName || entryFile === normalized) {
      return true;
    }
    return entry.path === normalized || entry.path.endsWith(`/${fileName}.md`);
  });
}

function namesFromParsedPack(parsed: NamesFileData): string[] {
  if (isCompoundPack(parsed)) {
    return (parsed.parts ?? []).flat().filter((name) => name.trim().length > 0);
  }
  return parsed.names.filter((name) => name.trim().length > 0);
}

/**
 * Resolve a Mix pack's source refs into weighted name lists.
 * Nested Mix packs flatten to their weighted corpus. Cycles and missing
 * sources return `error` instead of a partial result. `placeParts` is set only when every source,
 * through any nested mix, is a breakdown place pack: the keys the mix's place model is built with.
 */
export function resolveMixSources(
  mixPath: string,
  mixData: NamesFileData,
  index: MixPackIndexEntry[],
  visiting: Set<string> = new Set(),
  /** §10: passed to each source; a source without that section gives its whole list. */
  sectionRequest?: SectionRequest,
): { sources: MixSourceCorpus[]; placeParts?: PlacePartKeys; error?: string } {
  if (visiting.has(mixPath)) {
    return { sources: [], error: `Mix pack cycle involving ${mixData.packName || mixPath}.` };
  }

  visiting.add(mixPath);
  const sources: MixSourceCorpus[] = [];
  const placeParts: (PlacePartKeys | undefined)[] = [];
  const refs = mixData.mixSources ?? [];

  for (const ref of refs) {
    const found = findPackInIndex(index, ref.packName);
    if (!found) {
      visiting.delete(mixPath);
      return { sources: [], error: `Mix source pack not found: ${ref.packName}.` };
    }
    if (found.path === mixPath) {
      visiting.delete(mixPath);
      return { sources: [], error: `Mix pack cannot include itself.` };
    }

    const nested = resolvePackToCorpus(found, index, visiting, sectionRequest);
    if (nested.error) {
      visiting.delete(mixPath);
      return { sources: [], error: nested.error };
    }
    sources.push({ names: nested.names, weight: ref.weight });
    placeParts.push(nested.placeParts);
  }

  visiting.delete(mixPath);

  if (sources.length < 2) {
    return { sources: [], error: "Mix pack needs at least two source packs." };
  }

  const allPlace = placeParts.filter((p) => p !== undefined);
  return allPlace.length === sources.length ? { sources, placeParts: mixPlacePartKeys(allPlace) } : { sources };
}

function resolvePackToCorpus(
  entry: MixPackIndexEntry,
  index: MixPackIndexEntry[],
  visiting: Set<string>,
  sectionRequest?: SectionRequest,
): { names: string[]; placeParts?: PlacePartKeys; error?: string } {
  if (entry.parsed.packType !== "mixPack") {
    const { parsed } = entry;
    const isPlace = parsed.packType === "placePack" && (parsed.placeGenerator ?? "breakdown") === "breakdown";
    const names = sectionRequest && parsed.sectioned ? selectSectionNames(parsed.sectioned, sectionRequest).names : namesFromParsedPack(parsed);
    return { names, ...(isPlace ? { placeParts: placePartKeys(parsed) } : {}) };
  }

  const nested = resolveMixSources(entry.path, entry.parsed, index, visiting, sectionRequest);
  if (nested.error) return { names: [], error: nested.error };
  return { names: buildWeightedCorpus(nested.sources), ...(nested.placeParts ? { placeParts: nested.placeParts } : {}) };
}

const INVALID_FILENAME_CHARS = /[\\/:*?"<>|]/g;

export function sanitizePackNameForFilename(packName: string): string {
  const trimmed = (packName || "").trim().replace(/\s+/g, " ");
  const cleaned = trimmed.replace(INVALID_FILENAME_CHARS, "-").trim();
  return cleaned;
}
// ── Word list packs (§9) ────────────────────────────────────────────────────

export interface WordListFileData {
  packName: string;
  /** The pack's world, stored as `setting:` like every other pack. */
  setting: string;
  list: WordList;
  template?: boolean;
  templateOf?: string;
}

export function isWordListContent(content: string): boolean {
  const fm = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  return !!fm && /^type:\s*["']?word-list["']?\s*$/m.test(fm[1]);
}

export function parseWordListFileContent(content: string, fallbackName = "Word list"): WordListFileData {
  const fm = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  const frontmatter = fm ? fm[1] : "";
  const field = (key: string) => frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1].trim().replace(/^['"]|['"]$/g, "") ?? "";
  return {
    packName: field("packName") || fallbackName,
    setting: field("setting"),
    list: parseWordList(fm ? content.slice(fm[0].length) : content),
    ...parseTemplateFields(frontmatter),
  };
}

export function mergeWordListWithTemplate(derived: WordListFileData, template: WordListFileData): WordListFileData {
  return { ...derived, list: mergeWordLists(derived.list, template.list) };
}

export function createWordListFileContent(packName: string, body: string, templateOf?: string, template = false): string {
  const safePackName = (packName || "Word list").trim().replace(/\s+/g, " ");
  const templateLine = (template ? "template: true\n" : "") + (templateOf ? `template-of: "[[${templateOf}]]"\n` : "");
  return `---\ntype: word-list\npackName: ${safePackName}\nsetting: \n${templateLine}---\n\n${body.trim()}\n`;
}
