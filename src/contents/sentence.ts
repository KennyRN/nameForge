// The sentence of a place with its contents (docs/single-tables-brief.md §8.2): "Everything in a Norman & British ‹pass›, by ‹forest› and ‹river›, of the ‹medieval› era, …, ‹10 names in all›."
// The place's own module writes the clause about culture, era, world, region, land, mix, tone and people, so its menus and resets are that module's; this file puts the place in it. No
// Obsidian imports.

import { type BiomeCatalogue, BUILT_IN_BIOMES } from "../biomes";
import { lensCultureLabel } from "../lens";
import { mixHistory, SETTING_LABEL } from "../mixSentence";
import { dialsOf } from "../mixSentence";
import { findColonialCulture } from "../places/colonialCultures";
import { findFeature, offeredExtras, settingKeys } from "../tableData";
import { chooseWaters, defaultWatersState, watersSentence, type WatersSentenceState } from "../waters/sentence";
import { findRouteCulture } from "../routes/engine";
import { isSpaceModule } from "../places/space";
import { fantasticWord } from "../routes/sentence";
import { chooseWilds, defaultWildsState, type WildsChoice, type WildsField, type WildsSentenceState, wildsSentence } from "../wilds/sentence";
import { type WildsLikeModule, wildsEraLabel, wildsEras } from "../wilds/engine";
import { waterEras } from "../waters/engine";
import { anchorModule, anchorOffered, anchorSettings, contentsAnchors, contentsCount, CONTENTS_RULES, type ContentsModule, type ContentsOptions, isWatersModule } from "./engine";

/** The state of the place's own module (its `kind` is the place), with the setting and the count. */
export interface ContentsState extends WildsSentenceState {
  kind: string;
  /** Where a place belongs to more than one country ("a hill in moor country"); undefined is its main one. */
  setting?: string;
  count: number;
}
export type ContentsField = WildsField | "setting" | "count";
export type ContentsSegment = string | { field: ContentsField; text: string; title: string; choices: WildsChoice[]; current: string | undefined; fixed?: boolean; muted?: boolean };

const DEFAULT_ANCHOR = "pass";
const moduleDefaults = (m: ContentsModule): WildsSentenceState => (isWatersModule(m) ? (defaultWatersState(m) as unknown as WildsSentenceState) : defaultWildsState(m));
const erasOf = (m: ContentsModule): readonly string[] => (isWatersModule(m) ? waterEras(m) : wildsEras(m));

export const defaultContentsState = (): ContentsState => ({ ...moduleDefaults(anchorModule(DEFAULT_ANCHOR)), series: false, kind: DEFAULT_ANCHOR, count: CONTENTS_RULES.count });

export const contentsModuleOf = (state: Pick<ContentsState, "kind" | "setting">): ContentsModule => anchorModule(state.kind, state.setting);
export const anchorWord = (feature: string): string => findFeature(feature)?.one ?? feature;
const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** What the engine is given for a state. */
export function contentsOptions(state: ContentsState): ContentsOptions {
  const dials = dialsOf(state);
  return {
    anchor: state.kind,
    ...(state.setting ? { setting: state.setting } : {}),
    culture: state.culture,
    era: state.era,
    where: state.where,
    ...(state.scale ? { scale: state.scale } : {}),
    fantastic: state.fantastic,
    region: state.region,
    biome: state.biome,
    tone: state.tone,
    people: state.people,
    ...(dials ? { dials } : {}),
    ...(state.extras?.length ? { extras: state.extras } : {}),
    count: state.count,
  };
}

/** The places offered, under the country each belongs to. A place whose module has other eras is offered too: choosing it moves the era. */
function anchorChoices(state: ContentsState): WildsChoice[] {
  const order = settingKeys();
  const sorted = [...contentsAnchors()].sort((a, b) => order.indexOf(a.main) - order.indexOf(b.main));
  let last = "";
  const out: WildsChoice[] = [];
  for (const f of sorted) {
    const eras = erasOf(anchorModule(f.key));
    const era = eras.includes(state.era) ? state.era : moduleDefaults(anchorModule(f.key)).era;
    if (f.key !== state.kind && !anchorOffered({ ...contentsOptions(state), anchor: f.key, setting: undefined, era })) continue;
    const heading = cap(SETTING_LABEL[f.main] ?? f.main);
    out.push({ id: f.key, label: anchorWord(f.key), ...(heading !== last ? { heading, group: heading } : { group: heading }) });
    last = heading;
  }
  return out;
}

export function contentsSentence(state: ContentsState, catalogue: BiomeCatalogue = BUILT_IN_BIOMES): ContentsSegment[] {
  const module = contentsModuleOf(state);
  const inner = { ...state, series: false };
  const from = (isWatersModule(module) ? watersSentence(inner as unknown as WatersSentenceState, module, catalogue) : wildsSentence(inner, module, catalogue)) as ContentsSegment[];
  const out: ContentsSegment[] = [];
  const field = (s: ContentsSegment): ContentsField | undefined => (typeof s === "string" ? undefined : s.field);
  for (let i = 0; i < from.length; i++) {
    const s = from[i];
    if (typeof s === "string") { out.push(s); continue; }
    if (field(s) === "culture") {
      out.push(/^[aeiou]/i.test(s.text) ? "everything in an " : "everything in a ");
      out.push({ ...s, choices: s.choices.filter((c) => !findColonialCulture(c.id)) });
      continue;
    }
    // The contents are one list, drawn whole: no class link, and the count stands where the series link would.
    if (field(s) === "kindClass") { i++; continue; }
    if (field(s) === "series") continue;
    if (field(s) === "kind") {
      out.push({ field: "kind", text: anchorWord(state.kind), title: "The place whose contents are named", choices: anchorChoices(state), current: state.kind });
      const settings = anchorSettings(state.kind);
      if (settings.length > 1) {
        const text = (k: string) => `${SETTING_LABEL[k] ?? k} country`;
        const current = state.setting && settings.includes(state.setting) ? state.setting : settings[0];
        out.push(" in ", { field: "setting", text: text(current), title: "The country the place is in: whose names it takes", choices: settings.map((k) => ({ id: k, label: text(k) })), current });
      }
      continue;
    }
    out.push(/^mix(Style|People)$/.test(s.field) ? { ...s, choices: s.choices.filter((c) => !findColonialCulture(c.id)) } : s);
  }
  // The waters without a series link end on "people and places".
  if (!(typeof out[out.length - 1] === "string" && (out[out.length - 1] as string).endsWith(", "))) out.push(", ");
  const counts = Array.from({ length: CONTENTS_RULES.max - CONTENTS_RULES.min + 1 }, (_, i) => CONTENTS_RULES.min + i);
  out.push({ field: "count", text: `${state.count} names in all`, title: "How many things inside the place are named", choices: counts.map((n) => ({ id: String(n), label: `${n} names in all` })), current: String(state.count) });
  return out;
}

export function contentsSentenceText(segments: ContentsSegment[]): string {
  return `${cap(segments.map((s) => (typeof s === "string" ? s : s.text)).join(""))}.`;
}

/** The state moved to another place or country: the lens is kept wherever the new module can read it. */
function moveTo(state: ContentsState, kind: string, setting: string | undefined): ContentsState {
  const before = contentsModuleOf(state);
  const module = anchorModule(kind, setting);
  const base: ContentsState = { ...state, kind };
  if (setting && setting !== anchorSettings(kind)[0] && anchorSettings(kind).includes(setting)) base.setting = setting;
  else delete base.setting;
  if (module === before) return base;
  const d = moduleDefaults(module);
  if (!erasOf(module).includes(base.era)) base.era = d.era;
  const space = (m: ContentsModule) => !isWatersModule(m) && isSpaceModule(m);
  if (space(module) !== space(before)) { base.where = d.where; delete base.scale; }
  const extras = (base.extras ?? []).filter((e) => offeredExtras(module).includes(e));
  if (extras.length > 0) base.extras = extras;
  else delete base.extras;
  // The module's own resets (a region for a culture without regions, a land it does not offer).
  return settle(base, "culture", base.culture);
}

/** A choice made by the place's own module, with the place kept. */
function settle(state: ContentsState, field: WildsField, id: string | undefined): ContentsState {
  const module = contentsModuleOf(state);
  const next = (isWatersModule(module)
    ? chooseWaters(state as unknown as WatersSentenceState, field, id, module)
    : chooseWilds(state, field, id, module as WildsLikeModule)) as unknown as ContentsState;
  if (findColonialCulture(next.culture)) next.culture = moduleDefaults(module).culture;
  return { ...next, kind: state.kind, count: state.count, series: false };
}

export function chooseContents(state: ContentsState, field: ContentsField, id: string | undefined): ContentsState {
  switch (field) {
    case "count": return { ...state, count: contentsCount(Number(id)) };
    case "kind": return id && contentsAnchors().some((f) => f.key === id) ? moveTo(state, id, undefined) : state;
    case "setting": return moveTo(state, state.kind, id);
    case "kindClass":
    case "series": return state;
    default: {
      const next = settle(state, field, id);
      if (anchorOffered(contentsOptions(next))) return next;
      // The era or culture has no such place: the first of the same module that it does have.
      const module = contentsModuleOf(next);
      const other = contentsAnchors().find((f) => anchorModule(f.key) === module && anchorOffered({ ...contentsOptions(next), anchor: f.key, setting: undefined }));
      return other ? moveTo(next, other.key, undefined) : next;
    }
  }
}

/** "places and their contents · Alder Gap · pass · medieval · Norman & British", then what else was chosen. */
export function contentsHistoryLabel(state: ContentsState, name: string, moduleLabel: string): string {
  const setting = state.setting ? ` in ${SETTING_LABEL[state.setting] ?? state.setting} country` : "";
  return [
    moduleLabel,
    name,
    `${anchorWord(state.kind)}${setting}`,
    wildsEraLabel(state.era),
    lensCultureLabel(state.culture, findRouteCulture(state.culture)?.label ?? "General"),
    ...(state.fantastic ? [fantasticWord(state.era, state.fantastic)] : []),
    ...mixHistory(state),
    ...(state.tone !== "any" ? [state.tone] : []),
  ].filter((x) => x).join(" · ");
}
