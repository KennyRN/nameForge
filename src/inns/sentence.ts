// The inns and taverns sentence (Inns brief §2): "‹Norman & British› ‹houses of any kind› of the
// ‹medieval› era, in a ‹realistic› world, ‹across all of Britain›, ‹anywhere›, ‹as signs or with a
// house word›, ‹of any tone›, with ‹placeholders for› people and places, ‹each one separate›".
// Built as segments like the route and street sentences. No Obsidian imports.

import type { Fantastic } from "../styleLayer";
import { offeredExtras } from "../tableData";
import { type BiomeCatalogue, BUILT_IN_BIOMES } from "../biomes";
import { chooseMix, isMixField, mixHistory, type MixField, type MixState, extrasClause } from "../mixSentence";
import { mixClauseFor } from "../mixClause";
import { lensCultureLabel } from "../lens";
import { asSegment, chooseLens, eraWorldSegments } from "../lensSentence";
import { lensClause } from "../lensView";
import { regionPhrase } from "../colonialSentence";
import { type GroupPeople, type GroupToneChoice, GROUP_TONES, TONE_PHRASES } from "../groups/engine";
import { PLACE_SHAPE_REGIONS } from "../placeShapes";
import { findRouteCulture, ROUTE_CULTURES, ROUTE_ERAS, routeEraLabel, type RouteEra } from "../routes/engine";
import { fantasticWord, routeRegionText, showsRouteRegion } from "../routes/sentence";
import { hasSignTradition, INN_ANY, INN_FORMS, INN_KINDS, INN_SETTINGS, innKindsOffered, type InnForm, type InnKind, type InnSetting } from "./engine";

export interface InnSentenceState extends MixState {
  culture: string;
  /** A kind key; undefined is Any. */
  kind?: InnKind;
  era: RouteEra;
  fantastic: Fantastic;
  region?: string;
  setting: InnSetting;
  form: InnForm;
  tone: GroupToneChoice;
  people: GroupPeople;
  series: boolean;
}

export const DEFAULT_INN_STATE: InnSentenceState = {
  culture: "norman-british",
  era: "MD",
  fantastic: false,
  setting: "anywhere",
  form: "either",
  tone: "any",
  people: "real",
  series: false,
};

export type InnField = MixField | "culture" | "kind" | "era" | "fantastic" | "region" | "setting" | "form" | "tone" | "people" | "series";

export interface InnChoice {
  id: string | undefined;
  label: string;
  title?: string;
  group?: string;
  heading?: string;
}

export type InnSegment = string | { field: InnField; text: string; title: string; choices: InnChoice[]; current: string | undefined; fixed?: boolean; muted?: boolean };

const PEOPLE_TEXT: Record<GroupPeople, string> = { real: "real-world names for", generated: "generated names for", placeholders: "placeholders for", invented: "invented" };
const SERIES_TEXT = { off: "each one separate", on: "as one town" };
const settingText = (key: InnSetting) => INN_SETTINGS.find((s) => s.key === key)!.text;

/** §2.2: the form link shows for cultures with an English sign tradition. */
export const showsForm = (state: Pick<InnSentenceState, "culture">) => hasSignTradition(state.culture);

export function innSentence(state: InnSentenceState, catalogue: BiomeCatalogue = BUILT_IN_BIOMES): InnSegment[] {
  const out: InnSegment[] = [];
  const lens = lensClause("innNames", state, { cultureTitle: "Naming culture: whose customs the houses follow", regionTitle: "Weights the names towards a region's customs" });
  out.push(asSegment(lens.culture!, "culture"));
  out.push(" ");
  const offered = innKindsOffered(state.era);
  const kind = offered.find((k) => k.key === state.kind);
  out.push({
    field: "kind",
    text: kind ? kind.plural : INN_ANY,
    title: kind ? kind.description : INN_ANY.charAt(0).toUpperCase() + INN_ANY.slice(1),
    choices: [{ id: undefined, label: "Any" }, ...offered.map((k) => ({ id: k.key, label: k.menu, title: k.description }))],
    current: kind?.key,
  });
  out.push(...extrasClause(state, offeredExtras("inns")));
  const time = eraWorldSegments(lens, "era", "fantastic");
  out.push(...time);
  if (time.length > 0) out.push(", ");
  if (lens.region) {
    out.push(asSegment(lens.region, "region"));
    out.push(", ");
  }
  out.push({
    field: "setting",
    text: settingText(state.setting),
    title: "Where the house stands: weights country, town, harbour or roadside signs",
    choices: INN_SETTINGS.map((s) => ({ id: s.key, label: s.text })),
    current: state.setting,
  });
  out.push(", ");
  if (showsForm(state)) {
    out.push({
      field: "form",
      text: INN_FORMS[state.form],
      title: "A bare sign name, or the sign with Inn, Tavern and so on",
      choices: (["signs", "house", "either"] as InnForm[]).map((f) => ({ id: f, label: INN_FORMS[f] })),
      current: state.form,
    });
    out.push(", ");
  }
  // Brief 8 §21.3: the mix switch ends the lens clause; mixed, it opens the dials' clause.
  if (lens) out.push(...mixClauseFor(state, lens.culture!, catalogue), ", ");
  out.push({
    field: "tone",
    text: TONE_PHRASES[state.tone],
    title: "Tone: weights names towards a mood; it never rules any out",
    choices: (["any", ...GROUP_TONES] as GroupToneChoice[]).map((t) => ({ id: t, label: TONE_PHRASES[t] })),
    current: state.tone,
  });
  out.push(", with ");
  out.push({
    field: "people",
    text: PEOPLE_TEXT[state.people],
    title: "Placeholders like [owner], or invented names",
    choices: (["real", "generated", "placeholders", "invented"] as GroupPeople[]).map((p) => ({ id: p, label: PEOPLE_TEXT[p] })),
    current: state.people,
  });
  out.push(" people and places, ");
  out.push({
    field: "series",
    text: SERIES_TEXT[state.series ? "on" : "off"],
    title: "One town's houses: no sign word twice, one roadside house and one landmark",
    choices: [
      { id: "off", label: SERIES_TEXT.off },
      { id: "on", label: SERIES_TEXT.on },
    ],
    current: state.series ? "on" : "off",
  });
  return out;
}

/** GN §2.6: the sentence as plain text. */
export function innSentenceText(segments: InnSegment[]): string {
  const text = segments.map((s) => (typeof s === "string" ? s : s.text)).join("");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

/** §2.3: a state after one choice, with the resets that follow from it. */
export function chooseInn(state: InnSentenceState, field: InnField, id: string | undefined): InnSentenceState {
  if (isMixField(field)) return chooseMix(state, field, id);
  let next: InnSentenceState = { ...state };
  switch (field) {
    case "culture":
      next = chooseLens("innNames", next, "culture", id ?? DEFAULT_INN_STATE.culture);
      break;
    case "kind":
      next.kind = id as InnKind | undefined;
      break;
    case "era":
      next = chooseLens("innNames", next, "era", id, DEFAULT_INN_STATE.era);
      break;
    case "fantastic":
      next = chooseLens("innNames", next, "fantastic", id);
      break;
    case "region":
      next = chooseLens("innNames", next, "region", id);
      break;
    case "setting":
      next.setting = INN_SETTINGS.some((s) => s.key === id) ? (id as InnSetting) : "anywhere";
      break;
    case "form":
      next.form = (id as InnForm) ?? "either";
      break;
    case "tone":
      next.tone = (id as GroupToneChoice) ?? "any";
      break;
    case "people":
      next.people = (id as GroupPeople) ?? "real";
      break;
    case "series":
      next.series = id === "on";
      break;
  }
  // §2.3: a kind the era lacks resets to Any; region resets away from the British cultures.
  if (next.kind && !innKindsOffered(next.era).some((k) => k.key === next.kind)) next.kind = undefined;
  if (!showsRouteRegion(next)) next.region = undefined;
  return next;
}

/** The form the engine uses: hidden reads as either (§2.2). */
export const innFormFor = (state: InnSentenceState): InnForm => (showsForm(state) ? state.form : "either");

/** §1.2: "inns and taverns · {era} · {culture}", then kind, setting, region, steampunk or fantastic, tone and one town. */
export function innHistoryLabel(state: InnSentenceState): string {
  const culture = lensCultureLabel(state.culture, findRouteCulture(state.culture)?.label ?? "General");
  const kind = INN_KINDS.find((k) => k.key === state.kind);
  return [
    "inns and taverns",
    routeEraLabel(state.era),
    culture,
    ...(kind ? [kind.plural] : []),
    ...(state.setting !== "anywhere" ? [settingText(state.setting)] : []),
    ...(state.region && showsRouteRegion(state) ? [regionPhrase(state.region)] : []),
    ...(state.fantastic ? [fantasticWord(state.era, state.fantastic)] : []),
    ...mixHistory(state),
    ...(state.tone !== "any" ? [state.tone] : []),
    ...(state.series ? ["one town"] : []),
  ].join(" · ");
}
