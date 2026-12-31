// Brief 8 §21.3 (milestone 4C): the mix switch and the dials' clause, shared by every §1.1 module's sentence. The lens clause gains one link, ‹as one culture›. Set to ‹mixed›, it opens
//   "named in the ‹Roman› style, for ‹Aztec› people, with ‹spirits› for holy names, in ‹tropical island› land".
// Each link defaults to the culture and shows the culture's name (muted) while it does. No Obsidian imports.

import type { Dials } from "./dials";

/** The fields a module's state carries for the switch. Stored states without them are ‹as one culture›. */
export interface MixState {
  /** True when the dials are open. Absent: ‹as one culture›. */
  mixed?: boolean;
  dials?: Dials;
  /** Session only: the user opened the four dial links although every one still follows the culture. */
  split?: boolean;
  /** Brief 8 §26 (milestone 5B): up to two extra settings ("by ‹forest› and ‹river›"). Absent: none. Independent of the mix switch. */
  extras?: string[];
}

export type MixField = "mix" | "mixAll" | "mixStyle" | "mixPeople" | "mixHoly" | "mixLand" | "extra1" | "extra2";
export const MIX_FIELDS: readonly MixField[] = ["mix", "mixAll", "mixStyle", "mixPeople", "mixHoly", "mixLand", "extra1", "extra2"];
export const isMixField = (f: string): f is MixField => (MIX_FIELDS as readonly string[]).includes(f);

export interface MixChoice { id: string | undefined; label: string; title?: string; group?: string; tip?: string; heading?: string }
export interface MixSegment { field: MixField; text: string; title: string; choices: MixChoice[]; current: string | undefined; /** Shown muted: the link still follows the culture. */ muted?: boolean }

export interface MixArgs {
  state: MixState;
  /** The state's culture key and label: what each unset link follows. */
  cultureKey: string;
  cultureLabel: string;
  /** The module's culture menu (ids are lens culture keys). */
  cultures: MixChoice[];
  /** The land menu: biome ids, built-in and the user's, marked as the biome menus mark them. */
  lands: MixChoice[];
  /** What the land link says while it follows the culture (the culture's homeland, as a label). */
  homelandLabel: string;
  /** A biome id's label, for the land link's text. */
  landLabel: (id: string) => string | undefined;
}

export const HOLY_CHOICES: MixChoice[] = [
  { id: "spirits", label: "spirits", title: "Culture-neutral descriptions: the Green Spirit, the Old One of the Hill" },
  { id: "non-religious", label: "non-religious names", title: "Civic and virtue names: Liberty, Concord" },
  { id: "placeholders", label: "placeholders", title: "Leave the holy names as [holy person]" },
];
const HOLY_TEXT: Record<string, string> = { spirits: "spirits", "non-religious": "non-religious names", placeholders: "placeholders" };

const labelOf = (list: MixChoice[], id: string | undefined, fallback: string): string => (id === undefined ? fallback : list.find((c) => c.id === id)?.label ?? id);

/** The switch, and (when mixed) the dials' clause, as sentence segments. The switch comes first, so a caller can place it at the end of the lens clause. */
export function mixSegments(a: MixArgs): (string | MixSegment)[] {
  const d = a.state.dials ?? {};
  const out: (string | MixSegment)[] = [];
  out.push({ field: "mix", text: a.state.mixed ? "mixed" : "as one culture", title: "As one culture: every part of a name follows the culture. Mixed: choose the naming style, the people, the holy names and the land separately", choices: [{ id: "off", label: "as one culture" }, { id: "on", label: "mixed" }], current: a.state.mixed ? "on" : "off" });
  if (!a.state.mixed) return out;
  // While every dial follows the culture and none has been opened, the four clauses are one: "with everything following Norman & British".
  if (!a.state.split && !Object.keys(d).some((k) => k !== "lens" && d[k as keyof Dials] !== undefined)) {
    out.push(", with ", { field: "mixAll", text: `everything following ${a.cultureLabel}`, title: "The naming style, the people, the holy names and the land all follow the culture. Choose them separately to change one", choices: [{ id: "split", label: "Choose the naming style, people, holy names and land separately" }], current: undefined, muted: true });
    return out;
  }
  const follow = (label: string): MixChoice => ({ id: undefined, label: `${label} (the culture)` });
  out.push(", named in the ");
  out.push({ field: "mixStyle", text: labelOf(a.cultures, d.namingStyle, a.cultureLabel), title: "Naming style: whose shapes, generic words and word order the names use", choices: [follow(a.cultureLabel), ...a.cultures], current: d.namingStyle, ...(d.namingStyle === undefined ? { muted: true } : {}) });
  out.push(" style, for ");
  out.push({ field: "mixPeople", text: d.people === "placeholders" ? "placeholder" : labelOf(a.cultures, d.people, a.cultureLabel), title: "People: whose people tables fill the names of people", choices: [follow(a.cultureLabel), ...a.cultures, { id: "placeholders", label: "placeholders", title: "Leave people as [person]" }], current: d.people, ...(d.people === undefined ? { muted: true } : {}) });
  out.push(" people, with ");
  out.push({ field: "mixHoly", text: d.holy && HOLY_TEXT[d.holy] ? HOLY_TEXT[d.holy] : labelOf(a.cultures, d.holy, a.cultureLabel), title: "Holy: whose saints or gods fill the holy names. Polynesian and Andean give English descriptions only", choices: [follow(a.cultureLabel), ...a.cultures, ...HOLY_CHOICES], current: d.holy, ...(d.holy === undefined ? { muted: true } : {}) });
  out.push(" for holy names, in ");
  out.push({ field: "mixLand", text: labelOf(a.lands, d.land, a.homelandLabel), title: "Land: where the animals, trees, crops and terrain words come from", choices: [{ id: undefined, label: `${a.homelandLabel} (the culture's land)` }, ...a.lands], current: d.land, ...(d.land === undefined ? { muted: true } : {}) });
  out.push(" land");
  return out;
}

/** The state after a switch or dial choice. A dial set back to the culture is removed, and a state with no dial left is ‹as one culture› again only when the user says so. */
export function chooseMix<S extends MixState>(state: S, field: MixField, id: string | undefined): S {
  if (field === "extra1" || field === "extra2") return chooseExtra(state, field === "extra1" ? 0 : 1, id);
  if (field === "mix") {
    const next = { ...state };
    if (id === "on") next.mixed = true;
    else { delete next.mixed; delete next.dials; delete next.split; }
    return next;
  }
  if (field === "mixAll") return { ...state, mixed: true, split: true };
  const key = ({ mixStyle: "namingStyle", mixPeople: "people", mixHoly: "holy", mixLand: "land" } as const)[field];
  const dials: Dials = { ...(state.dials ?? {}) };
  if (id === undefined) delete dials[key];
  else dials[key] = id;
  const next: S = { ...state, mixed: true, split: true };
  if (Object.keys(dials).length > 0) next.dials = dials;
  else delete next.dials;
  return next;
}

/** §26.2: the state after one extras link. ‹nothing else› clears that extra (a second one moves up); a setting already chosen in the other link is not taken twice. */
export function chooseExtra<S extends MixState>(state: S, index: 0 | 1, id: string | undefined): S {
  const extras = [...(state.extras ?? [])];
  if (id === undefined) extras.splice(index, 1);
  else extras[index] = id;
  const next: S = { ...state };
  const kept = extras.filter((e, i) => e !== undefined && extras.indexOf(e) === i).slice(0, 2);
  if (kept.length > 0) next.extras = kept;
  else delete next.extras;
  return next;
}

/** §26.2: the extras link, straight after a module's feature words. Nothing when the module offers no setting (and has none stored). `offers` are setting keys. */
export function extrasSegments(state: MixState, offers: readonly string[]): (string | MixSegment)[] {
  const chosen = state.extras ?? [];
  const all = [...new Set([...chosen, ...offers])];
  if (all.length === 0) return [];
  const label = (id: string): string => SETTING_LABEL[id] ?? id;
  const choices = (except: string | undefined): MixChoice[] => [{ id: undefined, label: "nothing else" }, ...all.filter((e) => e !== except).map((e) => ({ id: e, label: label(e) }))];
  const out: (string | MixSegment)[] = [", by "];
  out.push({ field: "extra1", text: chosen[0] ? label(chosen[0]) : "nothing else", title: "An extra setting: names lean towards words and shapes that also fit it, without leaving the main setting", choices: choices(chosen[1]), current: chosen[0], ...(chosen[0] ? {} : { muted: true }) });
  if (chosen[0]) {
    out.push(" and ", { field: "extra2", text: chosen[1] ? label(chosen[1]) : "nothing else", title: "A second extra setting", choices: choices(chosen[0]), current: chosen[1], ...(chosen[1] ? {} : { muted: true }) });
  }
  return out;
}

/** The extras link and the comma that closes it, or nothing: it is pushed straight after a module's feature words, and what follows begins with a space. */
export const extrasClause = (state: MixState, offers: readonly string[]): (string | MixSegment)[] => {
  const seg = extrasSegments(state, offers);
  return seg.length > 0 ? [...seg, ","] : [];
};

/** The words the extras link shows for each setting. */
export const SETTING_LABEL: Record<string, string> = { mountain: "mountain", forest: "forest", desert: "desert", moor: "moor", wetland: "wetland", grassland: "grassland", sea: "sea", coast: "coast", chart: "sea chart", lands: "lands", river: "river", hill: "hill", farmland: "farmland", space: "space", hyperspace: "hyperspace", urban: "town", route: "road", sacred: "sacred ground" };

/** The extras an engine is given: only the state's own, and none when it has none. */
export const extrasOf = (state: MixState): { extras?: string[] } => (state.extras && state.extras.length > 0 ? { extras: state.extras } : {});

/** The dials an engine is given: none unless the state is mixed (a stored dial under ‹as one culture› is never read). */
export const dialsOf = (state: MixState): Dials | undefined => (state.mixed && state.dials && Object.keys(state.dials).length > 0 ? state.dials : undefined);

/** A short history word for a mixed state: "mixed", then each dial that is set. */
export function mixHistory(state: MixState): string[] {
  const d = dialsOf(state);
  const by = state.extras && state.extras.length > 0 ? [`by ${state.extras.map((e) => SETTING_LABEL[e] ?? e).join(" and ")}`] : [];
  return [...by, ...(state.mixed ? ["mixed", ...(d ? Object.entries(d).filter(([k]) => k !== "lens").map(([k, v]) => `${k === "namingStyle" ? "style" : k} ${v}`) : [])] : [])];
}
