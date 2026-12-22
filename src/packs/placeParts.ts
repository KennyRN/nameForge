// The four place-pack keys that control fixed parts (Place fixed parts brief §5). No Obsidian imports.

import { LISTED_PART_MAX_LENGTH, normalisePlacePart, type PlaceBuildOptions } from "../markov";

export interface PlacePartKeys {
  /** `auto` when missing: discovered parts plus listed ones. */
  placeFixedParts?: "auto" | "listed" | "off";
  placeOpenings?: string[];
  placeEndings?: string[];
  placeIgnore?: string[];
}

const LIST_KEYS = ["placeOpenings", "placeEndings", "placeIgnore"] as const;

const unquote = (v: string) => v.trim().replace(/^['"]|['"]$/g, "");

/** A key's entries, from one comma-separated line (brackets and quotes optional) or a YAML list. */
function readList(frontmatter: string, key: string): string[] | undefined {
  const lines = frontmatter.split(/\r?\n/);
  const at = lines.findIndex((line) => line.startsWith(`${key}:`));
  if (at < 0) return undefined;
  const inline = lines[at].slice(key.length + 1).trim();
  let raw: string[] = [];
  if (inline) {
    raw = unquote(inline.replace(/^\[|\]$/g, "")).split(",");
  } else {
    for (const line of lines.slice(at + 1)) {
      const item = line.match(/^\s*-\s+(.*)$/);
      if (!item) break;
      raw.push(item[1]);
    }
  }
  const parts = raw
    .map((entry) => normalisePlacePart(unquote(entry)))
    .filter((part) => part !== "" && Array.from(part).length <= LISTED_PART_MAX_LENGTH);
  return parts.length > 0 ? [...new Set(parts)] : undefined;
}

/** The keys a place pack's frontmatter sets; an empty or unknown value counts as not set. */
export function parsePlacePartKeys(frontmatter: string): PlacePartKeys {
  const out: PlacePartKeys = {};
  const mode = unquote(frontmatter.match(/^placeFixedParts:[ \t]*(.*)$/m)?.[1] ?? "").toLowerCase();
  if (mode === "auto" || mode === "listed" || mode === "off") out.placeFixedParts = mode;
  for (const key of LIST_KEYS) {
    const parts = readList(frontmatter, key);
    if (parts) out[key] = parts;
  }
  return out;
}

/** Just the four keys of a parsed pack, leaving out any it doesn't set. */
export function placePartKeys(pack: PlacePartKeys): PlacePartKeys {
  const out: PlacePartKeys = {};
  if (pack.placeFixedParts) out.placeFixedParts = pack.placeFixedParts;
  for (const key of LIST_KEYS) if (pack[key]?.length) out[key] = pack[key];
  return out;
}

/**
 * The keys a mix of place packs runs with (Markov quality brief §7): every source's lists together;
 * `off` or `listed` only when every source says so, otherwise `auto`.
 */
export function mixPlacePartKeys(sources: PlacePartKeys[]): PlacePartKeys {
  const out: PlacePartKeys = {};
  const modes = new Set(sources.map((s) => s.placeFixedParts ?? "auto"));
  const [mode] = modes;
  if (modes.size === 1 && mode !== "auto") out.placeFixedParts = mode;
  for (const key of LIST_KEYS) {
    const parts = [...new Set(sources.flatMap((s) => s[key] ?? []))];
    if (parts.length > 0) out[key] = parts;
  }
  return out;
}

/** Frontmatter lines for the keys a pack sets; empty when it sets none. */
export function placePartLines(pack: PlacePartKeys): string {
  const keys = placePartKeys(pack);
  const mode = keys.placeFixedParts ? `placeFixedParts: ${keys.placeFixedParts}\n` : "";
  return mode + LIST_KEYS.map((key) => (keys[key] ? `${key}: [${keys[key].map((p) => JSON.stringify(p)).join(", ")}]\n` : "")).join("");
}

/** A parsed pack's keys as the place model's build options. */
export function placeBuildOptions(pack: PlacePartKeys): PlaceBuildOptions {
  return {
    fixedParts: pack.placeFixedParts,
    openings: pack.placeOpenings,
    endings: pack.placeEndings,
    ignore: pack.placeIgnore,
  };
}
