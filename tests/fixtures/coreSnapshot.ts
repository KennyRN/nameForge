// nameforge-core brief §13.1: what every module of the plugin gives today, taken through the plugin's own modal (tests/helpers/headlessModal.ts) before the generators move into packages/core.
// `record` walks each module's sentence, choosing from its real menus, and keeps each choice made; `replay` makes the same choices again, so a new choice in a menu does not shift the walk.
import { mulberry32 } from "../../packages/core/src/markov";
import { RETIRED_SECTIONS, SECTION_ORDER, type NameForgeSection } from "../../packages/core/src/sections";
import type { MenuItem } from "../stubs/obsidian";
import { Headless, type Run } from "../helpers/headlessModal";
import { GUARDED_NOTES, PLAIN_NOTES } from "../../packages/core/tests/fixtures/coreNotes";

/** One choice: the link by its place in the sentence, its words, and the menu entry picked. */
export interface Pick { link: number; from: string; to: string; nth: number }
export interface StateRecord {
  notes: "plain" | "guarded";
  picks: Pick[];
  typed?: string;
  sentence: string;
  /** Every link's words, tooltip and menu, as one checksum. */
  menus: string;
  runs: Record<string, Run>;
  preset?: { suggested: string; description: string; note: string; status: string; run: Run; opened: string; openedRun: Run };
}
export type Snapshot = Record<string, StateRecord[]>;

export const SEEDS = [1, 20261, 4000000007];
export const SNAPSHOT_SECTIONS: NameForgeSection[] = [...SECTION_ORDER, ...RETIRED_SECTIONS];
const EDIT = /^Edit biomes/;
const TYPED: Partial<Record<NameForgeSection, string>> = { nameAgeing: "Londinium", peoplesTongues: "Ravenna\nThe Free City of Osk\nBrightwater" };
const FOLDERS = { plain: PLAIN_NOTES, guarded: GUARDED_NOTES };

const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
};
const usable = (items: MenuItem[]) => items.filter((i) => !i.disabled && !EDIT.test(i.title));

/** What the walks drive: the plugin's modal, or the package's own definitions (tests/helpers/coreDriver.ts). */
export type Driver = Pick<Headless, "section" | "activeSection" | "sentence" | "links" | "menu" | "pick" | "type" | "packs" | "load" | "generate" | "savePreset" | "openInModule" | "status">;
export type MakeDriver = (notes: Record<string, string>) => Promise<Driver>;
const viaModal: MakeDriver = (notes) => new Headless(notes).open();

async function open(section: NameForgeSection, notes: "plain" | "guarded", pack?: string, make: MakeDriver = viaModal): Promise<Driver> {
  const h = await make(FOLDERS[notes]);
  if (section !== "markov") await h.section(section);
  if (pack) await h.load(pack);
  return h;
}

async function readState(h: Driver, section: NameForgeSection, notes: "plain" | "guarded", picks: Pick[], count: number, withPreset: boolean): Promise<StateRecord> {
  const typed = TYPED[section];
  if (typed) h.type(typed);
  const menus: string[] = [];
  for (const link of h.links()) {
    menus.push(`${link.textContent}|${link.getAttribute("title")}|${link.getAttribute("class")}`);
    for (const i of await h.menu(link)) menus.push(`${i.title}${i.checked ? " *" : ""}${i.disabled ? " -" : ""}`);
  }
  const runs: Record<string, Run> = {};
  for (const seed of SEEDS) runs[seed] = await h.generate(seed, count);
  const out: StateRecord = { notes, picks, ...(typed ? { typed } : {}), sentence: h.sentence(), menus: hash(menus.join("\n")).toString(16), runs };
  if (!withPreset) return out;
  const saved = await h.savePreset("Saved Setup");
  if (!saved) return out;
  await h.section("markov");
  await h.load("Saved Setup");
  const status = h.status();
  const run = await h.generate(SEEDS[0], count);
  await h.openInModule();
  out.preset = { ...saved, status, run, opened: `${h.activeSection}: ${h.sentence()}`, openedRun: await h.generate(SEEDS[0], count) };
  return out;
}

/** Picks the menu entry called `title` from the first link that offers it. */
async function pickTitle(h: Driver, title: string, picks: Pick[]): Promise<boolean> {
  const links = h.links();
  for (let link = 0; link < links.length; link++) {
    const items = usable(await h.menu(links[link]));
    const nth = items.findIndex((i) => i.title === title);
    if (nth < 0) continue;
    picks.push({ link, from: links[link].textContent, to: title, nth: 0 });
    await h.pick(items[nth]);
    return true;
  }
  return false;
}

async function pickAt(h: Driver, link: number, rng: () => number, picks: Pick[]): Promise<void> {
  const el = h.links()[link];
  const items = usable(await h.menu(el));
  const open = items.filter((i) => !i.checked);
  if (open.length === 0) return;
  const item = open[Math.floor(rng() * open.length)];
  picks.push({ link, from: el.textContent, to: item.title, nth: items.filter((i) => i.title === item.title).indexOf(item) });
  await h.pick(item);
}

/** The states each module starts a walk from, by the words of the choices, besides its default. */
const STARTS: Partial<Record<NameForgeSection, string[][]>> = {
  settlementNames: [["names chosen per slot"], ["new lands", "names chosen per slot"], ["settled lands", "names chosen per slot"]],
  explorationPlaceShapes: [["names chosen per slot"]],
  empireExpansionPlaceShapes: [["names chosen per slot"]],
  placeShapes: [["names chosen per slot"]],
};
/** Choices of a biome pack that replaces a built-in, and of one of the user's own, wherever a module offers them. */
const BIOME_STARTS = ["temperate", "Salt Marshes"];

export async function record(section: NameForgeSection, log: (line: string) => void = () => undefined): Promise<StateRecord[]> {
  const out: StateRecord[] = [];
  if (section === "markov") {
    for (const pack of (await open(section, "plain")).packs()) {
      const first = await open(section, "plain", pack);
      const options = first.links().length > 0 ? usable(await first.menu(first.links()[0])).length : 1;
      for (let k = 0; k < Math.min(options, 4); k++) {
        const h = await open(section, "plain", pack);
        const picks: Pick[] = [];
        if (k > 0) await pickAt(h, 0, () => (k - 1) / Math.max(1, options - 1), picks);
        out.push({ ...(await readState(h, section, "plain", picks, 12, false)), typed: pack });
      }
    }
    return out;
  }
  const walk = async (label: string, notes: "plain" | "guarded", starts: string[], steps: number | "all", withPreset: boolean) => {
    const rng = mulberry32(hash(`${section} ${label}`));
    const h = await open(section, notes);
    const picks: Pick[] = [];
    for (const s of starts) if (!(await pickTitle(h, s, picks))) return;
    if (steps === "all") for (let i = picks.length === 0 ? 0 : 1; i < h.links().length; i++) await pickAt(h, i, rng, picks);
    else for (let i = 0; i < steps && h.links().length > 0; i++) await pickAt(h, Math.floor(rng() * h.links().length), rng, picks);
    try {
      out.push(await readState(h, section, notes, picks, notes === "guarded" ? 25 : 12, withPreset));
    } catch (error) {
      log(`${section} ${label}: ${error instanceof Error ? error.stack : String(error)} ${JSON.stringify(picks)}`);
      throw error;
    }
  };
  await walk("default", "plain", [], 0, true);
  for (let k = 1; k <= 7; k++) await walk(`walk ${k}`, "plain", [], section === "nameAgeing" || section === "nameTakeover" ? "all" : 2 + (k % 4), true);
  for (const [i, starts] of (STARTS[section] ?? []).entries()) for (let k = 0; k < 2; k++) await walk(`start ${i} ${k}`, "plain", starts, k === 0 ? 0 : "all", true);
  for (const biome of BIOME_STARTS) await walk(`biome ${biome}`, "plain", [biome], 0, true);
  await walk("guarded", "guarded", [], 0, false);
  await walk("guarded walk", "guarded", [], 3, false);
  return out;
}

/** The recorded states again: the same choices, on whatever code this is bundled with. */
export async function replay(section: NameForgeSection, states: readonly StateRecord[], make: MakeDriver = viaModal): Promise<StateRecord[]> {
  const out: StateRecord[] = [];
  for (const s of states) {
    const h = await open(section, s.notes, section === "markov" ? s.typed : undefined, make);
    for (const p of s.picks) {
      const link = h.links()[p.link];
      const item = link && usable(await h.menu(link)).filter((i) => i.title === p.to)[p.nth];
      if (!item) throw new Error(`${section}: “${p.to}” is no longer offered where “${p.from}” was.`);
      await h.pick(item);
    }
    const again = await readState(h, section, s.notes, s.picks, s.notes === "guarded" ? 25 : 12, !!s.preset);
    out.push(section === "markov" ? { ...again, typed: s.typed } : again);
  }
  return out;
}
