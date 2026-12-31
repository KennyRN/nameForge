// A place with its contents as markdown, and as a preset note (docs/single-tables-brief.md §8.6). A preset keeps what was drawn, not only the choices: the place's names, every item with
// its kind, seed count and whether it is kept, and the pattern of those named after the place. No Obsidian imports.

import type { MixState } from "../mixSentence";
import { type Contents, type ContentsItem, contentsAnchors, contentsCount, contentsGroups } from "./engine";
import { chooseContents, type ContentsState, contentsOptions, defaultContentsState } from "./sentence";

const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** The place as a bold line, then each kind as a list item with its names (settlement kit §9.2's list form). */
export function contentsMarkdown(c: Contents): string {
  return [`**${cap(c.anchor.text)}**`, "", ...contentsGroups(c).map((g) => `- ${g.heading}: ${g.items.map((i) => i.text).join(", ")}`), ""].join("\n");
}

export const CONTENTS_PRESET_MODULE = "place-contents";

export interface ContentsPreset {
  packName: string;
  description: string;
  contentsState: ContentsState;
  /** What was drawn when the preset was saved; absent, the preset draws afresh. */
  drawn?: Contents;
}

const quoted = (v: string) => `"${v.replace(/"/g, "'")}"`;

/** The note's own lines, after `type`, `module` and `packName`; `mix` is presets.ts's lines for the mix switch, dials and extras. */
export function contentsPresetLines(p: ContentsPreset, mix: readonly string[]): string[] {
  const s = p.contentsState;
  const d = p.drawn;
  return [
    `place: ${s.kind}`,
    ...(s.setting ? [`country: ${s.setting}`] : []),
    `culture: ${s.culture}`,
    `era: ${s.era}`,
    `where: ${s.where}`,
    ...(s.scale ? [`scale: ${s.scale}`] : []),
    `fantastic: ${s.fantastic}`,
    `region: ${s.region ?? "all"}`,
    `biome: ${s.biome ?? "any"}`,
    `tone: ${s.tone}`,
    `people: ${s.people}`,
    `count: ${s.count}`,
    ...mix,
    ...(d && d.items.length > 0
      ? [
          `seed: ${d.options.seed}`,
          `placeName: ${quoted(d.anchor.text)}`,
          `placeReroll: ${d.anchor.reroll}`,
          "placeNames:",
          ...d.anchor.candidates.map((c) => `  - ${quoted(c)}`),
          "items:",
          ...d.items.map((i) => `  - ${quoted([i.index, i.kind, i.reroll, i.pinned ? "kept" : "", i.text, i.shape?.p ?? "", i.shape?.alt ?? ""].join(" | "))}`),
        ]
      : []),
  ];
}

const parseItem = (line: string): ContentsItem | undefined => {
  const [index, kind, reroll, pinned, text, p, alt] = line.split("|").map((x) => x.trim());
  if (!text || !/^\d+$/.test(index) || !/^\d+$/.test(reroll)) return undefined;
  return { index: Number(index), kind, reroll: Number(reroll), pinned: pinned === "kept", text, ...(p ? { shape: { p, ...(alt ? { alt } : {}) } } : {}) };
};

/** A preset's values as a state, and what was drawn if the note holds it. `checked` are the lens values presets.ts has already read against the module's lists. */
export function contentsFromPreset(values: Record<string, string>, checked: Partial<ContentsState> & MixState, problems: string[]): Pick<ContentsPreset, "contentsState" | "drawn"> {
  let place = values.place || defaultContentsState().kind;
  if (!contentsAnchors().some((f) => f.key === place)) {
    problems.push(`Unknown place “${place}”.`);
    place = defaultContentsState().kind;
  }
  let state = chooseContents(defaultContentsState(), "kind", place);
  if (values.country) state = chooseContents(state, "setting", values.country);
  state = { ...state, ...checked, kind: place, count: contentsCount(Number(values.count) || undefined) };
  // The module's own resets, as for a choice made in the sentence.
  state = chooseContents(state, "culture", state.culture);
  if (!values.items || !values.placeName || state.kind !== place) return { contentsState: state };
  const holds = new Set(contentsAnchors().find((f) => f.key === place)!.contains.map((c) => c.feature));
  const items: ContentsItem[] = [];
  for (const line of values.items.split("\n")) {
    const item = parseItem(line);
    if (item && holds.has(item.kind) && !items.some((i) => i.index === item.index)) items.push(item);
    else problems.push(`Unreadable item “${line}”.`);
  }
  if (items.length === 0) return { contentsState: state };
  return {
    contentsState: state,
    drawn: {
      options: { ...contentsOptions(state), count: state.count, seed: Number(values.seed) >>> 0 },
      anchor: { text: values.placeName, candidates: (values.placeNames || values.placeName).split("\n"), reroll: Number(values.placeReroll) >>> 0 },
      items,
      notices: [],
    },
  };
}
