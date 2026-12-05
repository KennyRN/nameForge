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
}

export type MixField = "mix" | "mixAll" | "mixStyle" | "mixPeople" | "mixHoly" | "mixLand";
export const MIX_FIELDS: readonly MixField[] = ["mix", "mixAll", "mixStyle", "mixPeople", "mixHoly", "mixLand"];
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

/** The dials an engine is given: none unless the state is mixed (a stored dial under ‹as one culture› is never read). */
export const dialsOf = (state: MixState): Dials | undefined => (state.mixed && state.dials && Object.keys(state.dials).length > 0 ? state.dials : undefined);

/** A short history word for a mixed state: "mixed", then each dial that is set. */
export function mixHistory(state: MixState): string[] {
  const d = dialsOf(state);
  return state.mixed ? ["mixed", ...(d ? Object.entries(d).filter(([k]) => k !== "lens").map(([k, v]) => `${k === "namingStyle" ? "style" : k} ${v}`) : [])] : [];
}
