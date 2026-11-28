// Shared tables brief §3.4, §5.2 and §6: the people sources of the filler. A person slot ("[founder]",
// "[monarch]", "[holy person]", "[surname]") is said in the form its slot gives (people.json `slotForms`),
// from the people tables of the state's culture and period. In `generated` mode the given names and
// surnames come from the starter models (src/peopleGenerated.ts); regnal and holy names stay real. A
// culture with no table (a native people) gives nothing, so its bracket stays.

import "../lexiconWiring";
import BYNAMES from "../data/bynames.json";
import FILL from "../data/fill.json";
import PEOPLE from "../data/people.json";
import GROUP_NAMES from "../data/group-names.json";
import { SAINT_DATA, SAINT_WORDING, saintPool, sensitiveParent } from "../saints";
import { NORTH } from "../northData";
import { eraWeights, PERSON_SLOT_FORMS, peopleSourceFor, peopleTable, type PeopleEntry, type PeoplePeriod, type PeopleTable } from "../people";
import { generatedName, type GeneratedList } from "../peopleGenerated";
import { hashText } from "../sixD";
import { registerResolver, type FillRequest, type Resolver } from "./index";

type Form = [string, number];
interface SlotForm {
  withSurnames?: Form[];
  withoutSurnames?: Form[];
  forms?: Form[];
  sexShare?: { male: number; female: number };
}
const SLOTS = PERSON_SLOT_FORMS as unknown as Record<string, SlotForm>;

function pickWeighted<T>(items: readonly T[], weights: readonly number[], rng: () => number): T {
  const total = weights.reduce((s, w) => s + w, 0);
  let roll = rng() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i];
    if (roll < 0) return items[i];
  }
  return items[items.length - 1];
}
const pickForm = (forms: readonly Form[], rng: () => number): string => pickWeighted(forms.map((f) => f[0]), forms.map((f) => f[1]), rng);

/**
 * A name from a list, weighted by the list's order and (where it carries them) the state's era. Names in
 * `avoid` are skipped while the list has others (shared tables brief §14.1); when it has none left a repeat is allowed.
 */
function draw(list: readonly PeopleEntry[], era: string, rng: () => number, avoid: ReadonlySet<string>, capFamous = false): string {
  let free = avoid.size > 0 ? list.filter((e) => !avoid.has(e[0])) : list;
  // Second pass (brief §12 §4): a batch culture's list holds its famous figures (flagged `r`) to two in the names already drawn, so a ten-name list has no more.
  if (capFamous && avoid.size > 0) {
    const famous = new Set(list.filter((e) => typeof e[2] === "string" && e[2].includes("r")).map((e) => e[0]));
    let used = 0;
    for (const a of avoid) if (famous.has(a)) used++;
    if (used >= 2) {
      const plain = free.filter((e) => !famous.has(e[0]));
      if (plain.length > 0) free = plain;
    }
  }
  const from = free.length > 0 ? free : list;
  return pickWeighted(from, eraWeights(from, era), rng)[0];
}
const CAPPED = new Set(["turkic", "mongol", "arabic", "persian", "egyptian", "ethiopian", "bantu", "west-african", "steppe", "arabic-persian", "indian", "chinese", "japanese", "korean", "aztec", "maya", "andean", "polynesian", "american"]);

/** Titles for officials: the bynames module's ranks in the culture's bynames culture, without the royal ones. */
const ROYAL = /king|queen|prince|emperor|empress|pharaoh|khan|sultan|shah|caliph|tsar|inca|sovereign|chief$/i;
function officialTitle(culture: string, female: boolean, rng: () => number): string | undefined {
  const map = (PEOPLE.officialTitles.bynamesCulture as Record<string, string>)[culture] ?? "general";
  const ranks = ((BYNAMES.ranks as Record<string, { m?: string | null; f?: string | null; w?: string; x?: number; s?: string[] }[]>)[map] ?? []).filter((r) => !r.s);
  const options = ranks
    .map((r) => ({ word: r.w ?? (female ? r.f ?? r.m : r.m), x: r.x ?? 1 }))
    .filter((r): r is { word: string; x: number } => !!r.word && !ROYAL.test(r.word));
  if (options.length === 0) return undefined;
  return pickWeighted(options.map((o) => o.word), options.map((o) => o.x), rng);
}

/**
 * Shared tables brief §3.5: full names of famous real people ("James Cook"). Given names and surnames are drawn
 * separately, so the filler redraws when a pair makes one. Lower case, compared whole words.
 */
export const blockedNames: Set<string> = new Set(((PEOPLE as unknown as { blocked?: string[] }).blocked ?? []).map((n) => n.toLowerCase()));

/** Whether a said name holds a blocked full name ("Governor James Cook" does). */
export function isBlockedName(text: string): boolean {
  const lower = ` ${text.toLowerCase().replace(/[^a-z' -]+/g, " ")} `;
  for (const b of blockedNames) if (lower.includes(` ${b} `)) return true;
  return false;
}

interface Ctx {
  req: FillRequest;
  culture: string;
  period: PeoplePeriod;
  table: PeopleTable;
}

/** One given name of a sex, real or generated (a list with no model falls back to the real list). */
function given(c: Ctx, sex: "male" | "female"): string {
  if (c.req.mode === "generated") {
    const g = generatedName(c.culture, c.period, sex, c.req.rng, c.req.avoid);
    if (g) return g;
  }
  return draw(c.table[sex], c.req.era, c.req.rng, c.req.avoid, CAPPED.has(c.culture));
}

function surname(c: Ctx, sex: "male" | "female"): string {
  if (!c.table.surnames) return given(c, sex);
  if (c.req.mode === "generated") {
    const g = generatedName(c.culture, c.period, "surnames" satisfies GeneratedList, c.req.rng, c.req.avoid);
    if (g) return g;
  }
  return draw(c.table.surnames, c.req.era, c.req.rng, c.req.avoid, CAPPED.has(c.culture));
}

/** A ruler's name; where the table has none to give (§17), an ordinary given name. */
const regnal = (c: Ctx, sex: "male" | "female"): string => {
  const list = sex === "male" ? c.table.regnalMale : c.table.regnalFemale;
  return list.length > 0 ? draw(list, c.req.era, c.req.rng, c.req.avoid, CAPPED.has(c.culture)) : given(c, sex);
};

/** Says one person slot in its form. */
function person(c: Ctx, slot: string, known?: "male" | "female", plain = false): string | undefined {
  const spec = SLOTS[slot];
  if (!spec) return undefined;
  const rng = c.req.rng;
  const all = (c.table.surnames ? spec.withSurnames : spec.withoutSurnames) ?? spec.forms ?? spec.withSurnames ?? spec.withoutSurnames;
  if (!all) return undefined;
  // Northern Europe brief 5a §11.6: straight after a bare generic a person takes no title ("Lake Duke Hale"): only the forms without one.
  const untitled = plain ? all.filter((f) => !/\{(t|r)\}/.test(f[0])) : all;
  const forms = untitled.length > 0 ? untitled : all;
  const share = spec.sexShare ?? { male: 50, female: 50 };
  const rolled: "male" | "female" = rng() * (share.male + share.female) < share.male ? "male" : "female";
  // Shared tables brief §13.2 item 4: a name whose subject has a known sex (a female title) takes a given name of that sex.
  const sex = known ?? rolled;
  const form = pickForm(forms, rng);
  return form.replace(/\{(g|gm|gf|s|t|r|rm|rf)\}/g, (_w, token: string) => {
    switch (token) {
      case "g": return given(c, sex);
      case "gm": return given(c, "male");
      case "gf": return given(c, "female");
      case "s": return surname(c, sex);
      case "t": return officialTitle(c.culture, sex === "female", rng) ?? given(c, sex);
      case "r": {
        let ruler = pickForm(c.table.rulerForms.male, rng);
        const name = regnal(c, "male");
        // Shared tables brief §13.4: "Inca {m}" is never put on a name that already holds Inca ("Manco Inca", "Inca Roca").
        if (/\bInca\b/.test(ruler) && /\bInca\b/.test(name)) ruler = c.table.rulerForms.male.map((f) => f[0]).find((f) => !/\bInca\b/.test(f)) ?? ruler;
        return ruler.replace("{m}", name);
      }
      case "rm": return regnal(c, "male");
      default: return regnal(c, "female");
    }
  });
}

/** Brief §16: the saint cultures' own "holy" tables name saints, so no draw outside saintEras reads them; the other tables lose the saints they name. */
const NOT_THEIRS = new Set(SAINT_DATA.notOtherCultures);
const holyPeople = (culture: string, table: PeopleTable | undefined): PeopleEntry[] =>
  SAINT_DATA.lists[culture] || SAINT_DATA.mixes[culture] ? [] : (table?.holy ?? []).filter((e) => !NOT_THEIRS.has(e[0]));
const HOLY_TITLES = (GROUP_NAMES as unknown as { lists: { holyTitle: { w: string }[] } }).lists.holyTitle.map((e) => e.w);

const SAINT_STYLE = /^(?:Saint|Blessed|the Blessed|the Venerable|Bishop|Abbot|Abba|Father|Brother) \{n\}$/;

/** A saint where the state's culture names them in its era; else one of the culture's other holy people, or a holy person by title. Two draws each way. */
function holy(c: Ctx, plain = false): string {
  const saints = saintPool(c.req.saintCulture ?? c.req.culture, c.req.saintEra ?? c.req.era);
  const roll = c.req.rng();
  if (saints.length > 0) {
    const free = saints.filter(([n]) => !c.req.avoid.has(n) && !c.req.avoid.has(`Saint ${n}`));
    const from = free.length > 0 ? free : saints;
    const name = pickWeighted(from.map(([n]) => n), from.map(([, w]) => w), c.req.rng);
    if (plain) return roll < 0.7 ? `Saint ${name}` : name;
    // The culture's own forms of address that suit a saint ("the Venerable {n}"); an apostle, Mary, an archangel or a saint of the whole Church, and every colonial one, is "Saint {n}".
    const styles = SAINT_DATA.universal.includes(name) || SAINT_DATA.colonialRegional[c.req.saintCulture ?? c.req.culture] ? [] : c.table.holyForms.filter((f) => SAINT_STYLE.test(f[0]));
    return (styles.length > 0 ? weighted(styles, roll) : "Saint {n}").replace("{n}", name);
  }
  // §17: a sensitive culture has no holy people: where it names no saint, an ordinary person stands there.
  if (sensitiveParent(c.req.culture)) return draw(c.table.male, c.req.era, c.req.rng, c.req.avoid);
  let list = holyPeople(c.culture, c.table);
  let table = c.table;
  if (list.length === 0) {
    const old = peopleTable(c.req.culture, "historic");
    list = holyPeople(c.req.culture, old);
    if (list.length > 0) table = old!;
  }
  if (list.length === 0) return `the ${HOLY_TITLES[Math.floor(c.req.rng() * HOLY_TITLES.length)]}`;
  const forms = table.holyForms.filter((f) => !SAINT_WORDING.test(f[0]));
  const picked = forms.length === 0 || (plain && roll >= 0.7) ? "{n}" : weighted(forms, roll);
  return picked.replace("{n}", draw(list, c.req.era, c.req.rng, c.req.avoid));
}
/** The form a roll already made picks. */
const weighted = (forms: readonly Form[], roll: number): string => pickForm(forms, () => roll);

function context(req: FillRequest): Ctx | undefined {
  const source = peopleSourceFor(req.culture, req.region, req.era, req.rng);
  return source ? { req, culture: source.culture, period: source.period, table: source.table } : undefined;
}

/**
 * The person who stands in for a deity title that may not own a place ("She Who Weaves"): a given name from the culture's own people table, chosen by the text of the title. It draws from no
 * random stream, so no other name moves. Famous and holy figures are passed over.
 */
export function titlePerson(culture: string, era: string, title: string): string | undefined {
  // A constant in place of a stream: a mix reads one fixed table, and no other culture's table is drawn for the future eras.
  const source = peopleSourceFor(culture, undefined, era, () => 0.999999);
  if (!source) return undefined;
  const names = [...source.table.male, ...source.table.female].filter((e) => !(typeof e[2] === "string" && /[rs]/.test(e[2])) && !isBlockedName(e[0])).map((e) => e[0]);
  return names.length > 0 ? names[hashText(title) % names.length] : undefined;
}

export const personResolver: Resolver = (req) => {
  const c = context(req);
  if (!c || !req.slot) return undefined;
  let said = person(c, req.slot, req.sex, req.plain);
  // A pair that makes a famous real person is drawn again.
  for (let attempt = 0; said !== undefined && isBlockedName(said) && attempt < 12; attempt++) said = person(c, req.slot, req.sex, req.plain);
  // Brief 6a Part A §2: a short list whose unused names are all blocked ones repeats a name rather than leave the bracket.
  if (said !== undefined && isBlockedName(said) && req.avoid.size > 0) {
    const open: Ctx = { ...c, req: { ...c.req, avoid: new Set<string>() } };
    said = person(open, req.slot, req.sex, req.plain);
    for (let attempt = 0; said !== undefined && isBlockedName(said) && attempt < 12; attempt++) said = person(open, req.slot, req.sex, req.plain);
  }
  return said !== undefined && isBlockedName(said) ? undefined : said;
};
export const holyResolver: Resolver = (req) => {
  const c = context(req);
  return c ? holy(c, req.plain) : undefined;
};
export const surnameResolver: Resolver = (req) => {
  const c = context(req);
  return c ? surname(c, req.rng() < 0.7 ? "male" : "female") : undefined;
};

/**
 * Shared tables brief §14.2: the people who coined old place names ("Godricing Tarn"). The culture is drawn by the
 * `oldNames` weights in fill.json (Anglo-Saxon by default, Scandinavian, Welsh, Cornish or Scottish by region), and the
 * name is a man's given name from that culture's historic table, whatever the state's culture or era.
 * Northern Europe brief 5a §11.6: the culture first (Irish names are Irish, Welsh Welsh, Norse and Scandinavian Scandinavian, German German;
 * Celtic by its region, else evenly the four nations), the region second, and only the English keys (and the rest) draw Anglo-Saxon, with the Danelaw share.
 */
const OLD_NAMES = (FILL as unknown as { oldNames: { default: [string, number][]; regions: Record<string, [string, number][]>; cultures: Record<string, [string, number][]> } }).oldNames;
/**
 * Brief 5b §12.3: a name that is also a feature word of a module list ("Turlough", a seasonal lake) is not drawn for an old personal name
 * ("Turloughing Tarn"): the names come from the people tables, but never one that reads as a landscape word.
 */
let featureWords: Set<string> | undefined;
function featureWordSet(): Set<string> {
  if (featureWords) return featureWords;
  featureWords = new Set<string>();
  const add = (w: unknown) => { if (typeof w === "string") featureWords!.add(w.trim()); };
  for (const pool of Object.values(NORTH.vocab.pools)) {
    for (const e of pool.entries ?? []) add(e.w);
    for (const list of Object.values(pool.cultureExtra ?? {})) for (const e of list) add(e.w);
  }
  for (const tag of [...Object.keys(NORTH.wilds.regionTags), ...Object.keys(NORTH.waters.regionTags)]) add(tag.charAt(0).toUpperCase() + tag.slice(1));
  return featureWords;
}
export const oldPersonResolver: Resolver = (req) => {
  const byCulture = OLD_NAMES.cultures[req.culture];
  const weights = (req.culture === "celtic" && req.region ? OLD_NAMES.regions[req.region] : undefined) ?? byCulture ?? (req.region ? OLD_NAMES.regions[req.region] : undefined) ?? OLD_NAMES.default;
  const culture = pickWeighted(weights.map((w) => w[0]), weights.map((w) => w[1]), req.rng);
  const c = context({ ...req, culture, era: "MD", period: "historic", region: undefined });
  if (!c) return undefined;
  return given({ ...c, req: { ...c.req, avoid: new Set([...c.req.avoid, ...featureWordSet()]) } }, "male");
};

/** Registers the people sources with the filler. */
export function registerPeopleResolvers(): void {
  registerResolver("person", personResolver);
  registerResolver("holy", holyResolver);
  registerResolver("surname", surnameResolver);
  registerResolver("oldPerson", oldPersonResolver);
}
