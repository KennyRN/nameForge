// The configuration note: the settings, and the histories of generated and aged names and of settlement kits (brief §8.3). Text in and text out; the host reads and writes the file.

import { kitHistorySection, parseKitHistory } from "../settlement/kitHistory";

export const MAX_HISTORY_ENTRIES = 50;

/** What a host without these settings passes, which is what the plugin starts with. */
export const DEFAULT_GENERATION_SETTINGS = { faithfulness: 2, strictness: 3 };

export interface GenerationHistoryEntry {
  /** The pack's name, or the module's label and choices; `historySection` gives the module. */
  packName: string;
  timestamp: string;
  seed: number;
  count?: number;
  /** A settlement kit's or a place's whole block, shown again from the history. */
  block?: string;
}

/** One run of name ageing, kept in its own history. */
export interface AgeingHistoryEntry {
  timestamp: string;
  seed: number;
  label: string;
}

export interface Configuration {
  namesFilePath?: string;
  packName?: string;
  folderPath?: string;
  settlementsFolder?: string;
  faithfulness?: number;
  strictness?: number;
  previousGenerations?: GenerationHistoryEntry[];
  ageingHistory?: AgeingHistoryEntry[];
}

/** A time as the histories write it: "20261231-120000". */
export function historyTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

/** A seed as the user typed it, or undefined where it isn't a number. */
export function parseSeedInput(value?: string): number | undefined {
  if (!value || !value.trim()) return undefined;
  const parsed = Number(value.trim());
  return Number.isFinite(parsed) ? Math.floor(parsed) >>> 0 : undefined;
}

/**
 * The history line format is `- {timestamp} | {seed} | {packName} ({count})` —
 * the timestamp and seed are fixed-format tokens matched before the free-text
 * packName, so a pack name containing "|" still parses correctly (it's
 * always "everything after the second pipe"). The trailing "(count)" is
 * optional so lines written before this field existed still parse.
 */
const HISTORY_LINE_PATTERN = /^-\s*(\d{8}-\d{6})\s*\|\s*(-?\d+)\s*\|\s*(.*)$/;
const HISTORY_COUNT_SUFFIX_PATTERN = /^(.*)\s\((\d+)\)$/;

/** The lines of one `## Heading` section, up to the next `## ` heading or the end. */
function sectionLines(body: string, heading: string): string[] | null {
  const headingIndex = body.indexOf(heading);
  if (headingIndex === -1) {
    return null;
  }
  const rest = body.slice(headingIndex + heading.length);
  const next = rest.search(/\n## /);
  return (next === -1 ? rest : rest.slice(0, next)).split(/\r?\n/);
}

function parseGenerationHistory(body: string): GenerationHistoryEntry[] {
  const lines = sectionLines(body, "## Generation History");
  if (!lines) {
    return [];
  }

  const entries: GenerationHistoryEntry[] = [];
  for (const line of lines) {
    const match = line.match(HISTORY_LINE_PATTERN);
    if (!match) {
      continue;
    }
    const [, timestamp, seedText, rest] = match;
    const seed = Number(seedText);
    if (!Number.isFinite(seed)) {
      continue;
    }
    const countMatch = rest.match(HISTORY_COUNT_SUFFIX_PATTERN);
    const packName = (countMatch ? countMatch[1] : rest).trim();
    const count = countMatch ? Number(countMatch[2]) : undefined;
    entries.push({ timestamp, seed, packName, count });
  }

  return entries;
}

/** Ageing history lines share the generation history's `- {timestamp} | {seed} | {label}` shape. */
function parseAgeingHistory(body: string): AgeingHistoryEntry[] {
  const lines = sectionLines(body, "## Ageing History");
  if (!lines) {
    return [];
  }
  const entries: AgeingHistoryEntry[] = [];
  for (const line of lines) {
    const match = line.match(HISTORY_LINE_PATTERN);
    if (!match) {
      continue;
    }
    const seed = Number(match[2]);
    if (Number.isFinite(seed)) {
      entries.push({ timestamp: match[1], seed, label: match[3].trim() });
    }
  }
  return entries;
}

function createAgeingHistorySection(history?: AgeingHistoryEntry[]): string {
  if (!history || history.length === 0) {
    return "";
  }
  const lines = history.slice(0, MAX_HISTORY_ENTRIES).map((entry) => `- ${entry.timestamp} | ${entry.seed} | ${entry.label}`);
  return `\n## Ageing History\n\n${lines.join("\n")}\n`;
}

function createGenerationHistorySection(history?: GenerationHistoryEntry[]): string {
  if (!history || history.length === 0) {
    return "";
  }

  const lines = history
    .slice(0, MAX_HISTORY_ENTRIES)
    .map((entry) => `- ${entry.timestamp} | ${entry.seed} | ${entry.packName}${entry.count !== undefined ? ` (${entry.count})` : ""}`);
  return `\n## Generation History\n\n${lines.join("\n")}\n`;
}

/** Reads a configuration note. */
export function parseConfiguration(content: string): Partial<Configuration> {
  const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*/);
  if (!frontmatterMatch) {
    return {};
  }

  const parsed: Partial<Configuration> = {};
  for (const line of frontmatterMatch[1].split("\n")) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) {
      continue;
    }

    const [, key, value] = match;
    const trimmedValue = value.trim().replace(/^['"]|['"]$/g, "");

    if (key === "folder") {
      parsed.folderPath = trimmedValue;
    } else if (key === "namesFilePath") {
      parsed.namesFilePath = trimmedValue;
    } else if (key === "packName") {
      parsed.packName = trimmedValue;
    } else if (key === "settlementsFolder") {
      parsed.settlementsFolder = trimmedValue;
    } else if (key === "faithfulness") {
      const numeric = Number(trimmedValue);
      if (!Number.isNaN(numeric)) {
        parsed.faithfulness = numeric;
      }
    } else if (key === "strictness") {
      const numeric = Number(trimmedValue);
      if (!Number.isNaN(numeric)) {
        parsed.strictness = numeric;
      }
    }
  }

  const body = content.slice(frontmatterMatch[0].length);
  const history = parseGenerationHistory(body);
  // Settlement kit §1.2: each kit's or place's block, kept in its own section.
  const blocks = parseKitHistory(body);
  for (const entry of history) {
    const block = blocks.get(`${entry.timestamp} | ${entry.seed}`);
    if (block && (entry.packName.startsWith("settlement kit") || entry.packName.startsWith("places and their contents"))) entry.block = block;
  }
  if (history.length > 0) {
    parsed.previousGenerations = history;
  }
  const ageing = parseAgeingHistory(body);
  if (ageing.length > 0) {
    parsed.ageingHistory = ageing;
  }

  return parsed;
}

/** Writes one. `folder` is the names folder, as the host names it. */
export function writeConfiguration(settings: Configuration, folder: string): string {
  const lines = [`folder: ${folder}`, `namesFilePath: ${settings.namesFilePath || ""}`];

  const trimmedPackName = (settings.packName || "").trim().replace(/\s+/g, " ");
  if (trimmedPackName) {
    lines.push(`packName: ${trimmedPackName}`);
  }

  const settlements = (settings.settlementsFolder || "").trim();
  if (settlements) {
    lines.push(`settlementsFolder: ${settlements}`);
  }

  lines.push(`faithfulness: ${settings.faithfulness ?? DEFAULT_GENERATION_SETTINGS.faithfulness}`);
  lines.push(`strictness: ${settings.strictness ?? DEFAULT_GENERATION_SETTINGS.strictness}`);

  const frontmatter = `---\ntype: configurationFile\n${lines.join("\n")}\n---\n`;
  return (
    frontmatter +
    createGenerationHistorySection(settings.previousGenerations) +
    createAgeingHistorySection(settings.ageingHistory) +
    kitHistorySection((settings.previousGenerations ?? []).slice(0, MAX_HISTORY_ENTRIES))
  );
}
