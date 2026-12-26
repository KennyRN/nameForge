// The group names sentence (Group brief §2): "‹General›-themed ‹orders and faiths of any kind› of the
// ‹pre-industrial› era, in a ‹historic or low fantasy› world, using ‹formal or everyday› names ‹that
// say what they are›, with ‹placeholders for› people and places". The era and world links are the lens
// clause's (one sentence brief §4, §7.2). Built as segments like the tribal sentence.
// No Obsidian imports.

import type { Fantastic } from "../styleLayer";
import { fantasyClosed, withoutFantasy } from "../fantasyGate";
import { chooseLens, eraWorldSegments } from "../lensSentence";
import { lensClause, registerLensRules } from "../lensView";
import { scalePhrase, scaleInfo, scalesFor, type ScaleChoice } from "../space/scale";
import { LENS_CULTURES, LENS_MENU } from "../lens";
import { CULTURE_TRADITION, findTradition, TRIBAL_TRADITIONS, traditionOfCulture } from "../tribes/engine";
import {
  canFront,
  commoditiesInSetting,
  type GroupFamily,
  type GroupForm,
  type GroupFront,
  type GroupGenre,
  type GroupPeople,
  type GroupToneChoice,
  GROUP_TONES,
  groupSetting,
  TONE_PHRASES,
  SETTING_PHRASES,
  typesInSetting,
} from "./engine";

export interface GroupSentenceState {
  tradition: string;
  /** Northern Europe brief 5c: the culture picked in the shared menu (its tradition is `tradition`); undefined for a stored tradition, which runs as saved. */
  culture?: string;
  /** A type key; undefined is Any. */
  type?: string;
  genre: GroupGenre;
  fantastic: Fantastic;
  form: GroupForm;
  front: GroupFront;
  people: GroupPeople;
  /** Tone brief §5: the tone, and whether one press gives one related set. */
  tone: GroupToneChoice;
  series: boolean;
  /** Companies brief §5.1: "any" or a commodity group key (trade family only). */
  commodity: string;
  /** Stellar brief §9: the scale of space names; shown, and used, in sci-fi only. */
  scale?: ScaleChoice;
}

export type GroupField = "scale" | "commodity" | "tradition" | "type" | "era" | "genre" | "fantastic" | "form" | "tone" | "front" | "people" | "series";

export interface GroupChoice {
  id: string | undefined;
  label: string;
}

export type GroupSegment = string | { field: GroupField; text: string; title: string; choices: GroupChoice[]; current: string | undefined; fixed?: boolean };

export const DEFAULT_GROUP_STATE: GroupSentenceState = {
  tradition: "general",
  genre: "fantasy",
  fantastic: false,
  form: "any",
  front: "say",
  people: "real",
  tone: "any",
  series: false,
  commodity: "any",
  scale: "any",
};

export const GENRE_TEXT: Record<GroupGenre, string> = { fantasy: "fantasy", steam: "steampunk", modern: "modern", scifi: "science fiction" };
export const FANTASTIC_TEXT: Record<"fantasy" | "modern", [string, string]> = {
  fantasy: ["of historic or low fantasy", "of high or epic fantasy"],
  modern: ["as it really is", "of contemporary fantasy"],
};
const FORM_TEXT: Record<GroupForm, string> = { any: "formal or everyday", formal: "formal", everyday: "everyday" };
const FRONT_TEXT: Record<GroupFront, string> = { say: "that say what they are", hide: "that hide what they are", may: "that may hide what they are" };
const PEOPLE_TEXT: Record<GroupPeople, string> = { real: "real-world names for", generated: "generated names for", placeholders: "placeholders for", invented: "invented" };
const SERIES_TEXT = { off: "each one separate", on: "as one related set" };

/** §2.2: whether the front link shows: the type can take a front, or Any with one available type that can. */
export function showsFront(state: GroupSentenceState, family: GroupFamily): boolean {
  const available = typesInSetting(family, groupSetting(state.genre, state.fantastic));
  const type = available.find((t) => t.key === state.type);
  return type ? canFront(type) : available.some(canFront);
}

/** §2.2: the front the engine uses: "say" whenever the front link is hidden. */
export function effectiveFront(state: GroupSentenceState, family: GroupFamily): GroupFront {
  return showsFront(state, family) ? state.front : "say";
}

/** Companies brief §5.1: the commodity link shows for the trade family with type Any or a type that deals in goods. */
export function showsCommodity(state: GroupSentenceState, family: GroupFamily): boolean {
  if (family.key !== "trade") return false;
  const type = typesInSetting(family, groupSetting(state.genre, state.fantastic)).find((t) => t.key === state.type);
  return !type || !!type.commodity;
}

/** Companies brief §5.1: the commodity the engine uses: anything whenever the link is hidden. */
export function effectiveCommodity(state: GroupSentenceState, family: GroupFamily): string {
  return showsCommodity(state, family) ? state.commodity : "any";
}

/**
 * §2.4: supernatural modern is always contemporary fantasy: its world link offers that alone, and choosing the
 * modern band switches it on. (Supernatural courts offer fantasy and modern only: the probe finds no future band.)
 */
registerLensRules("supernaturalCourts", {
  worlds: (state, ids) => (state.genre === "modern" ? ids.filter((id) => id === "fantastic") : ids),
  after: (_previous, next, field) => (field === "era" && next.genre === "modern" && !next.fantastic ? { ...next, fantastic: true } : next),
});

/**
 * Northern Europe brief 5c B1: the shared culture menu (the lens menu's headings and order), offering the cultures the families have a flavour for,
 * and a stored tradition that isn't one of them (Germanic, or a stored local one) as it is.
 */
export function cultureMenu(state: Pick<GroupSentenceState, "tradition" | "culture">): { id: string; label: string; group?: string; heading?: string }[] {
  const out: { id: string; label: string; group?: string; heading?: string }[] = [];
  const seen = new Set<string>();
  for (const block of LENS_MENU) {
    let first = true;
    for (const e of block.entries) {
      const key = e.key;
      if (!key || !CULTURE_TRADITION[key] || seen.has(key)) continue;
      const label = e.label ?? LENS_CULTURES.find((c) => c.key === key)?.label;
      if (!label) continue;
      seen.add(key);
      out.push({ id: key, label, ...(first && block.heading ? { group: block.heading, heading: block.heading } : {}) });
      first = false;
    }
  }
  // Traditions the menu has no culture for (Sahul…), and a stored tradition no culture reads (Germanic): kept, under their own labels.
  const reachable = new Set(out.map((c) => CULTURE_TRADITION[c.id]));
  for (const t of TRIBAL_TRADITIONS) {
    if (!reachable.has(t.key) && (t.key === state.tradition || ["sahul"].includes(t.key))) out.push({ id: t.key, label: t.label });
  }
  return out;
}

/** Traditions that are broad mixes, not one culture: a stored one highlights nothing (5d §14.1 item 8). */
const BROAD_TRADITIONS = new Set(["germanic"]);
/** The menu entry a stored tradition highlights: the culture of the same key, or the only culture that reads it; none for a mix or a tradition several cultures read. */
function highlightedFor(menu: { id: string }[], key: string): string | undefined {
  const same = menu.find((c) => c.id === key);
  if (same) return same.id;
  if (BROAD_TRADITIONS.has(key)) return undefined;
  const readers = menu.filter((c) => CULTURE_TRADITION[c.id] === key);
  return readers.length === 1 ? readers[0].id : undefined;
}

export function groupSentence(asked: GroupSentenceState, family: GroupFamily): GroupSegment[] {
  const state = withoutFantasy(asked);
  const out: GroupSegment[] = [];
  const tradition = TRIBAL_TRADITIONS.find((t) => t.key === state.tradition) ?? TRIBAL_TRADITIONS[0];
  // Supernatural courts are not offered to a culture closed to fantasy.
  const menu = cultureMenu(state).filter((c) => family.section !== "supernaturalCourts" || !fantasyClosed(c.id));
  // A stored tradition is shown with its own label until a culture is picked (one sentence brief rule 4).
  const picked = state.culture ? menu.find((c) => c.id === state.culture) : undefined;
  out.push({
    field: "tradition",
    text: picked ? picked.label : tradition.label,
    title: tradition.key === "general" ? "No cultural flavour" : tradition.drawsOn,
    choices: menu,
    current: picked?.id ?? highlightedFor(menu, tradition.key),
  });
  out.push("-themed ");
  const setting = groupSetting(state.genre, state.fantastic);
  const available = typesInSetting(family, setting);
  const type = available.find((t) => t.key === state.type);
  out.push({
    field: "type",
    text: type ? type.sentence : family.any,
    title: type ? type.description : `Any of the ${family.label}`,
    choices: [{ id: undefined, label: "Any" }, ...available.map((t) => ({ id: t.key, label: t.menu }))],
    current: type?.key,
  });
  if (showsCommodity(state, family)) {
    const groups = commoditiesInSetting(setting);
    const group = groups.find((c) => c.key === state.commodity);
    out.push(" dealing in ");
    out.push({
      field: "commodity",
      text: group ? group.label : "anything",
      title: "What the company trades in: shapes its names where a shape names goods",
      choices: [{ id: "any", label: "anything" }, ...groups.map((c) => ({ id: c.key, label: c.label }))],
      current: group ? group.key : "any",
    });
    out.push(",");
  }
  // The era and world links: the lens clause's, as the future band has no fantastic setting and supernatural
  // courts in a modern world are always contemporary fantasy (the rules registered below).
  out.push(...eraWorldSegments(lensClause(family.section, state), "era", "fantastic"));
  // Stellar brief §9: sci-fi groups name space at a scale.
  if (state.genre === "scifi") {
    const scale = state.scale ?? "any";
    out.push(" at ");
    out.push({
      field: "scale",
      text: scalePhrase(scale),
      title: scaleInfo(scale).tooltip,
      choices: scalesFor(undefined).map((c) => ({ id: c, label: scaleInfo(c).label })),
      current: scale,
    });
  }
  out.push(", using ");
  out.push({
    field: "form",
    text: FORM_TEXT[state.form],
    title: "Formal titles, everyday names, or both",
    choices: (["any", "formal", "everyday"] as GroupForm[]).map((f) => ({ id: f, label: FORM_TEXT[f] })),
    current: state.form,
  });
  out.push(" names ");
  // Tone brief §5.2: the tone sits between form and front.
  out.push({
    field: "tone",
    text: TONE_PHRASES[state.tone],
    title: "Tone: weights names towards a mood; it never rules any out",
    choices: (["any", ...GROUP_TONES] as GroupToneChoice[]).map((t) => ({ id: t, label: TONE_PHRASES[t] })),
    current: state.tone,
  });
  if (showsFront(state, family)) {
    out.push(" ");
    out.push({
      field: "front",
      text: FRONT_TEXT[state.front],
      title: "Front names: respectable names that hide what a group really is",
      choices: (["say", "hide", "may"] as GroupFront[]).map((f) => ({ id: f, label: FRONT_TEXT[f] })),
      current: state.front,
    });
  }
  out.push(", with ");
  out.push({
    field: "people",
    text: PEOPLE_TEXT[state.people],
    title: "Placeholders like [commander], or invented names",
    choices: (["real", "generated", "placeholders", "invented"] as GroupPeople[]).map((p) => ({ id: p, label: PEOPLE_TEXT[p] })),
    current: state.people,
  });
  out.push(" people and places");
  // Tone brief §5.2: the series link comes last, only with a type picked.
  if (type) {
    out.push(", ");
    out.push({
      field: "series",
      text: SERIES_TEXT[state.series ? "on" : "off"],
      title: "A related set: one shape, sharing a town, colour, owner or a number sequence",
      choices: (["off", "on"] as const).map((v) => ({ id: v, label: SERIES_TEXT[v] })),
      current: state.series ? "on" : "off",
    });
  }
  return out;
}

/** §2.6: the sentence as plain text, for preset descriptions. */
export function groupSentenceText(segments: GroupSegment[]): string {
  const text = segments.map((s) => (typeof s === "string" ? s : s.text)).join("");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

/** §2.4: a state after one choice, with the resets that follow from it. */
export function chooseGroup(state: GroupSentenceState, field: GroupField, id: string | undefined, family: GroupFamily): GroupSentenceState {
  let next: GroupSentenceState = { ...state };
  switch (field) {
    case "tradition": {
      // A culture of the shared menu (or a tradition kept as it was): the tradition it reads, and the culture itself.
      const key = id ?? "general";
      next.tradition = traditionOfCulture(key);
      next.culture = CULTURE_TRADITION[key] ? key : undefined;
      if (!findTradition(next.tradition)) next.tradition = "general";
      break;
    }
    case "type":
      next.type = id;
      break;
    case "era":
      next = chooseLens(family.section, next, "era", id);
      break;
    case "genre":
      next.genre = (id as GroupGenre) ?? "fantasy";
      if (family.key === "supernatural" && next.genre === "modern") next.fantastic = true;
      break;
    case "fantastic":
      next = chooseLens(family.section, next, "fantastic", id);
      break;
    case "form":
      next.form = (id as GroupForm) ?? "any";
      break;
    case "front":
      next.front = (id as GroupFront) ?? "say";
      break;
    case "people":
      next.people = (id as GroupPeople) ?? "real";
      break;
    case "tone":
      next.tone = (id as GroupToneChoice) ?? "any";
      break;
    case "series":
      next.series = id === "on";
      break;
    case "commodity":
      next.commodity = id ?? "any";
      break;
    case "scale":
      next.scale = (id as ScaleChoice) ?? "any";
      break;
  }
  // Genre or fantastic changed: a type the new setting lacks resets to Any.
  const available = typesInSetting(family, groupSetting(next.genre, next.fantastic));
  if (next.type && !available.some((t) => t.key === next.type)) next = { ...next, type: undefined };
  // Type changed: a type that can't take a front resets the front to "say".
  if (field === "type" && next.type && !showsFront(next, family)) next = { ...next, front: "say" };
  // Companies brief §5.1: a type without commodities, or a setting without the group, resets it to anything.
  if (next.commodity !== "any") {
    const offered = commoditiesInSetting(groupSetting(next.genre, next.fantastic)).some((c) => c.key === next.commodity);
    if (!offered || !showsCommodity(next, family)) next = { ...next, commodity: "any" };
  }
  // Tone brief §5.3: with type Any, series is off.
  if (!next.type && next.series) next = { ...next, series: false };
  return next;
}

/** Group brief §13: a preset's values as a sentence state. */
export function groupPresetState(preset: {
  tradition: string;
  groupType: string;
  genre: GroupGenre;
  fantastic: Fantastic;
  form: GroupForm;
  front: GroupFront;
  people: GroupPeople;
  tone: GroupToneChoice;
  series: boolean;
  commodity?: string;
  scale?: ScaleChoice;
}): GroupSentenceState {
  return {
    tradition: preset.tradition,
    type: preset.groupType === "any" ? undefined : preset.groupType,
    genre: preset.genre,
    fantastic: preset.fantastic,
    form: preset.form,
    front: preset.front,
    people: preset.people,
    tone: preset.tone,
    series: preset.groupType !== "any" && preset.series,
    commodity: preset.commodity ?? "any",
    scale: preset.scale ?? "any",
  };
}

/** Stellar brief §9: the scale the engine uses: any whenever the link is hidden (not sci-fi). */
export function effectiveScale(state: GroupSentenceState): ScaleChoice {
  return state.genre === "scifi" ? state.scale ?? "any" : "any";
}
