// One sentence brief §5.2: the probe behind `npm run offers`. For each family A and B module it runs the
// engines (seeds 1, 42 and 2024, 12 names) and records which eras, worlds and region views can change
// that module's names. `scripts/make-lens-offers.mjs` writes the result to packages/core/src/data/lens-offers.json and
// packages/core/tests/lensOffers.test.ts regenerates it in memory to check the file is current. Nothing here changes an
// engine: each module is driven as packages/core/tests/lensBaseline.test.ts drives it.
import { createHash } from "node:crypto";
import { BUILT_IN_BIOMES } from "../../src/biomes";
import { generateRouteNames } from "../../src/routes/engine";
import { DEFAULT_ROUTE_STATE, routeSentence } from "../../src/routes/sentence";
import { generateStreetNames } from "../../src/streets/engine";
import { DEFAULT_STREET_STATE, streetSentence } from "../../src/streets/sentence";
import { generateInnNames } from "../../src/inns/engine";
import { DEFAULT_INN_STATE, innFormFor, innSentence } from "../../src/inns/sentence";
import { generateBuildingNames } from "../../src/buildings/engine";
import { DEFAULT_BUILDING_STATE, buildingSentence } from "../../src/buildings/sentence";
import { generateMonumentNames } from "../../src/monuments/engine";
import { DEFAULT_MONUMENT_STATE, monumentSentence } from "../../src/monuments/sentence";
import { generateKit } from "../../src/settlement/kit";
import { kitNoteContent } from "../../src/settlement/kitFormat";
import { DEFAULT_KIT_STATE, kitSentence } from "../../src/settlement/kitSentence";
import { generateWatersNames, type WatersModule } from "../../src/waters/engine";
import { defaultWatersState, watersSentence } from "../../src/waters/sentence";
import { generateWildsNames, PLACE_MODULES, WILDS_MODULES } from "../../src/wilds/engine";
import { defaultWildsState, wildsSentence } from "../../src/wilds/sentence";
import { generateEventNames } from "../../src/events/engine";
import { DEFAULT_EVENT_STATE, eventSentence } from "../../src/events/sentence";
import { generateMoneyNames } from "../../src/money/engine";
import { DEFAULT_MONEY_STATE, moneySentence } from "../../src/money/sentence";
import { generateThingNames, type ThingModule } from "../../src/things/engine";
import { DEFAULT_THING_STATE, thingSentence } from "../../src/things/sentence";
import { generateDeityNames } from "../../src/deities/engine";
import { DEFAULT_DEITY_STATE, DEFAULT_SACRED_PLACE_STATE, DEITIES_MODULE_KINDS, deitySentence, sacredPlaceAsDeityState, sacredPlaceSentence } from "../../src/deities/sentence";
import { generateTimeSkyNames } from "../../src/timesky/engine";
import { DEFAULT_CALENDAR_STATE, DEFAULT_SKY_STATE, timeSentence } from "../../src/timesky/calendarSentence";
import { generatePeopleRows } from "../../src/peoples/engine";
import { DEFAULT_PEOPLE_STATE, peopleSentence } from "../../src/peoples/sentence";
import { familyForSection, generateGroupNames } from "../../src/groups/engine";
import { DEFAULT_GROUP_STATE, groupSentence } from "../../src/groups/sentence";
import { GROUP_NAME_SECTIONS } from "../../src/sections";
import { generateBynames, type BynameModule } from "../../src/bynames/engine";
import { DEFAULT_BYNAME_STATE, bynameSentence } from "../../src/bynames/sentence";
import { generateVesselNames, type VesselModule } from "../../src/vessels/engine";
import { defaultVesselState, vesselSentence } from "../../src/vessels/sentence";
import { generateRealmNames, REALM_ERAS } from "../../src/realms/engine";
import { DEFAULT_REALM_STATE, realmSentence } from "../../src/realms/sentence";
import { LENS_ERAS } from "../../src/lens";
import { COLONIAL_CULTURES } from "../../src/places/colonialCultures";
import { isTraditionAvailable } from "../../src/colonialShapes";
import { WILDS_DATA } from "../../src/wilds/engine";
import lensData from "../../src/data/lens.json";
import { rosterCultures } from "../../src/lensRosters";
import "../../src/lensRosterSources";
import { ROUTE_ERAS } from "../../src/routes/engine";
import { waterEras } from "../../src/waters/engine";
import { wildsEras } from "../../src/wilds/engine";
import { MORE_WORLDS, worldIn, type MoreWorld } from "../../src/styleLayer";

const SEEDS = [1, 42, 2024];
const COUNT = 12;
const PEOPLE_INPUT = ["Aldwin", "Brenna of the Vale", "Cassius", "Dagmar", "Eskil Thorne", "Fenwick", "Gaela", "Hrolf", "Isolde", "Jorund", "Kestrel", "Lysander"];
const limits = { biomes: BUILT_IN_BIOMES.all, findBiome: (id: string | undefined) => BUILT_IN_BIOMES.find(id), spaceBiomes: BUILT_IN_BIOMES.space };

type State = Record<string, unknown>;
type Segment = string | { field: string; choices: { id?: string }[] };

interface Spec {
  key: string;
  family: "A" | "B";
  /** The sentence state's default. */
  state: () => State;
  /** The module's sentence for a state: its menus say which cultures and kinds it offers. */
  sentence: (state: State) => Segment[];
  /** Finished strings (or lines) for a state and seed. */
  run: (state: State, seed: number) => string[];
  /** The state field that holds the culture. */
  culture: string;
  /** The links whose choices are the module's kinds. */
  kinds: string[];
}

const textsOf = (result: unknown): string[] => {
  const r = result as { names?: unknown[]; rows?: unknown[] };
  return ((r.names ?? r.rows ?? []) as (string | { text?: string; name?: string })[]).map((n) => (typeof n === "string" ? n : n.text ?? n.name ?? ""));
};

const THING_KEY: Record<string, ThingModule> = { armsNames: "arms", treasureNames: "treasure", bookNames: "book" };

function specs(): Spec[] {
  const out: Spec[] = [];
  const add = (s: Spec) => out.push(s);
  // ── Family A ────────────────────────────────────────────────────────────
  add({ key: "routeNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_ROUTE_STATE }), sentence: (s) => routeSentence(s as never), run: (s, seed) => textsOf(generateRouteNames({ ...(s as never), count: COUNT, seed })) });
  add({ key: "sacredPlaces", family: "A", culture: "culture", kinds: ["domain"], state: () => ({ ...DEFAULT_SACRED_PLACE_STATE }), sentence: (s) => sacredPlaceSentence(s as never), run: (s, seed) => textsOf(generateDeityNames({ ...sacredPlaceAsDeityState(s as never), count: COUNT, seed })) });
  add({ key: "streetNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_STREET_STATE }), sentence: (s) => streetSentence(s as never), run: (s, seed) => textsOf(generateStreetNames({ ...(s as never), count: COUNT, seed })) });
  add({
    key: "innNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_INN_STATE }), sentence: (s) => innSentence(s as never),
    run: (s, seed) => textsOf(generateInnNames({ ...(s as never), form: innFormFor(s as never), count: COUNT, seed })),
  });
  add({ key: "buildingNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_BUILDING_STATE }), sentence: (s) => buildingSentence(s as never), run: (s, seed) => textsOf(generateBuildingNames({ ...(s as never), count: COUNT, seed })) });
  add({ key: "monumentNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_MONUMENT_STATE }), sentence: (s) => monumentSentence(s as never), run: (s, seed) => textsOf(generateMonumentNames({ ...(s as never), count: COUNT, seed })) });
  add({ key: "settlementKit", family: "A", culture: "culture", kinds: ["size"], state: () => ({ ...DEFAULT_KIT_STATE }), sentence: (s) => kitSentence(s as never), run: (s, seed) => kitNoteContent(generateKit({ ...(s as never), seed })).split("\n") });
  for (const module of ["seasLakes", "coastsIslands", "seaCharts"] as WatersModule[]) {
    add({ key: module, family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...defaultWatersState(module) }), sentence: (s) => watersSentence(s as never, module), run: (s, seed) => textsOf(generateWatersNames({ ...(s as never), module, count: COUNT, seed })) });
  }
  for (const module of [...WILDS_MODULES, ...PLACE_MODULES]) {
    add({ key: module, family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...defaultWildsState(module) }), sentence: (s) => wildsSentence(s as never, module), run: (s, seed) => textsOf(generateWildsNames({ ...(s as never), module, count: COUNT, seed })) });
  }
  add({ key: "eventNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_EVENT_STATE }), sentence: (s) => eventSentence(s as never), run: (s, seed) => textsOf(generateEventNames({ ...(s as never), count: COUNT, seed })) });
  add({ key: "moneyNames", family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_MONEY_STATE }), sentence: (s) => moneySentence(s as never), run: (s, seed) => textsOf(generateMoneyNames({ ...(s as never), count: COUNT, seed })) });
  for (const [key, thingModule] of Object.entries(THING_KEY)) {
    add({
      key, family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_THING_STATE }), sentence: (s) => thingSentence(thingModule, s as never),
      run: (s, seed) => textsOf(generateThingNames({ ...(s as never), module: thingModule, count: COUNT, seed })),
    });
  }
  add({
    key: "deityNames", family: "A", culture: "culture", kinds: ["kind", "domain"], state: () => ({ ...DEFAULT_DEITY_STATE }), sentence: (s) => deitySentence(s as never),
    run: (s, seed) => textsOf(generateDeityNames({ ...(s as never), kinds: DEITIES_MODULE_KINDS, count: COUNT, seed })),
  });
  for (const [key, module, base] of [["calendarNames", "calendar", DEFAULT_CALENDAR_STATE], ["skyNames", "sky", DEFAULT_SKY_STATE]] as const) {
    add({ key, family: "A", culture: "culture", kinds: ["kind"], state: () => ({ ...base }), sentence: (s) => timeSentence(module, s as never, limits), run: (s, seed) => textsOf(generateTimeSkyNames({ ...(s as never), count: COUNT, seed })) });
  }
  add({
    key: "peoplesTongues", family: "A", culture: "culture", kinds: [], state: () => ({ ...DEFAULT_PEOPLE_STATE }), sentence: (s) => peopleSentence(s as never),
    run: (s, seed) => {
      const st = s as { culture: string; era: string; giving: never; detail: never; tone: never };
      return textsOf(generatePeopleRows({ names: PEOPLE_INPUT, giving: DEFAULT_PEOPLE_STATE.giving, detail: DEFAULT_PEOPLE_STATE.detail, tone: DEFAULT_PEOPLE_STATE.tone, culture: st.culture, era: st.era as never, seed }));
    },
  });
  // ── Family B ────────────────────────────────────────────────────────────
  for (const section of GROUP_NAME_SECTIONS) {
    const family = familyForSection(section);
    if (!family) continue;
    add({
      key: section, family: "B", culture: "tradition", kinds: ["type"], state: () => ({ ...DEFAULT_GROUP_STATE }), sentence: (s) => groupSentence(s as never, family),
      run: (s, seed) => textsOf(generateGroupNames({ ...(s as never), family: family.key, count: COUNT, seed })),
    });
  }
  for (const module of ["epithets", "familyNames", "titles"] as BynameModule[]) {
    add({ key: module, family: "B", culture: "culture", kinds: ["kind"], state: () => ({ ...DEFAULT_BYNAME_STATE }), sentence: (s) => bynameSentence(s as never, module), run: (s, seed) => textsOf(generateBynames({ ...(s as never), module, count: COUNT, seed })) });
  }
  for (const module of ["ships", "spacecraft", "aircraft", "landVehicles"] as VesselModule[]) {
    add({ key: module, family: "B", culture: "culture", kinds: ["function"], state: () => ({ ...defaultVesselState(module) }), sentence: (s) => vesselSentence(s as never, module), run: (s, seed) => textsOf(generateVesselNames({ ...(s as never), module, count: COUNT, seed })) });
  }
  add({ key: "realms", family: "B", culture: "culture", kinds: ["character"], state: () => ({ ...DEFAULT_REALM_STATE }), sentence: (s) => realmSentence(s as never, limits), run: (s, seed) => textsOf(generateRealmNames({ ...(s as never), count: COUNT, seed })) });
  return out;
}

// ── The probe ──────────────────────────────────────────────────────────────

const link = (segments: Segment[], field: string) => segments.find((s): s is Exclude<Segment, string> => typeof s !== "string" && s.field === field);
const ids = (segments: Segment[], field: string): string[] => (link(segments, field)?.choices ?? []).map((c) => c.id).filter((id): id is string => id !== undefined);

// The probe finds what a module offers from its own engine and roster, never from its sentence: the sentence's
// culture, era, world and region links are built from the file this probe writes.
const LENS_MODULES = (lensData as unknown as { modules: Record<string, { sentence: { fields?: { where?: string | null; fantastic: string | null; region: string | null }; roster?: string | null } }> }).modules;
/** The era codes a family A module offers (its own list). */
function offeredEras(key: string): string[] {
  if (([...WILDS_MODULES, ...PLACE_MODULES] as readonly string[]).includes(key)) return [...wildsEras(key as never)] as string[];
  if (["seasLakes", "coastsIslands", "seaCharts"].includes(key)) return [...waterEras(key as WatersModule)] as string[];
  return ROUTE_ERAS.map((e) => e.code);
}
/** The culture keys a module offers today (its roster). */
const offeredCultures = (spec: Spec): string[] => {
  const roster = LENS_MODULES[spec.key].sentence.roster;
  // The group families have no culture link of their own: their tribal tradition link is the culture, unchanged.
  return roster ? rosterCultures(roster).map((c) => c.key) : ids(spec.sentence(spec.state()), spec.culture);
};
/** Batch 7c: the modules with a steam age band: a steampunk genre of its own, or, for realms, an era (the vessels choose a steampunk style instead). */
const STEAM_MODULES = new Set(["mysticOrders", "martialOrders", "underworldGroups", "tradeGuilds", "adventureCompanies", "powerFactions", "epithets", "titles", "familyNames", "realms"]);
/** The genres a family B module offers, by the module's own rule (it is what its genre menu listed). */
const offeredGenres = (spec: Spec): string[] => (spec.key === "supernaturalCourts" ? ["fantasy", "modern"] : spec.key === "spacecraft" ? ["modern", "scifi"] : STEAM_MODULES.has(spec.key) ? ["fantasy", "steam", "modern", "scifi"] : ["fantasy", "modern", "scifi"]);

/** Batch 7d: the further worlds a module may offer in an era or band: those its era has, less the ones lens.json → styleNotOffered leaves out. The vessels choose a style instead. */
const NOT_OFFERED = (lensData as unknown as { styleNotOffered: Record<string, Record<string, string>> }).styleNotOffered;
const VESSEL_KEYS = ["ships", "spacecraft", "aircraft", "landVehicles"];
const furtherWorlds = (spec: Spec, eras: string[]): MoreWorld[] => (VESSEL_KEYS.includes(spec.key) ? [] : MORE_WORLDS.filter((w) => eras.some((e) => worldIn(e, w) === w) && !NOT_OFFERED[w]?.[spec.key]));

/** One run's finished strings, or the error it threw, as its own output. */
function attempt(spec: Spec, state: State, seed: number): string {
  try {
    // Shared tables brief §6: the probe looks for what a lens link changes in the engines' own words, so people stay placeholders.
    return JSON.stringify(spec.run("people" in state ? { ...state, people: "placeholders" } : state, seed));
  } catch (error) {
    return `error: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/** The fixed inputs of §5.2: the defaults, then each kind, then each culture, each at the three seeds. */
function variants(spec: Spec): State[] {
  const base = spec.state();
  const segments = spec.sentence(base);
  const list: State[] = [{}];
  for (const field of spec.kinds) for (const id of ids(segments, field)) list.push({ [field]: id });
  for (const id of offeredCultures(spec)) list.push({ [spec.culture]: id });
  return list;
}

/** A digest of every run of the module in a state (the variants applied over it). */
function signature(spec: Spec, variantList: State[], state: State): string {
  const hash = createHash("sha1");
  for (const v of variantList) for (const seed of SEEDS) hash.update(attempt(spec, { ...state, ...v }, seed)).update("\n");
  return hash.digest("hex");
}

const BAND_LABEL: Record<string, string> = { fantasy: "pre-industrial", steam: "steam age", modern: "industrial and modern", scifi: "future" };
/** The era a family B module is probed at in each band (realms store an era of their own; the rest store none). */
const BAND_ERA: Record<string, string> = { fantasy: "medieval", steam: "steamAge", modern: "modern", scifi: "interstellar" };

export interface ModuleOffers {
  family: "A" | "B";
  /** Family A: runs of adjacent eras that never differ. Family B: the bands offered. */
  eras: string[][] | string[];
  /** Per era (family A) or band (family B): "plain" always, "fantastic" where switching it changes the names, then each further world of the era that does (batch 7d). */
  worlds: Record<string, string[]>;
  /** Only for modules with a region field: the views of Celtic that change the names. */
  views?: string[];
  /** Per where (new, settled): the colonial cultures that change the names, for the modules with a where link. */
  colonial?: Record<string, string[]>;
  /** Realms only: their own eras, in runs of adjacent eras that never differ (the genre follows the era). */
  eraRuns?: string[][];
  /** Place modules split brief §6, only for the wild lands and seas and coasts modules: the classes that change the names (choosing one gives names, and not the same names as all). The class link shows when there are two or more. */
  classes?: string[];
}

const CLASSES = ["natural", "managed", "constructed"];
/** The modules whose kinds carry a class. */
const hasClasses = (key: string): boolean => ([...WILDS_MODULES, ...PLACE_MODULES] as readonly string[]).includes(key) || ["seasLakes", "coastsIslands", "seaCharts"].includes(key);

/** §6: a class is offered when running the module with only that class gives names and differs from running it with all. */
function offeredClasses(spec: Spec): string[] {
  const base = spec.state();
  const run = (state: State) => SEEDS.map((seed) => attempt(spec, state, seed));
  const all = run(base).join("\n");
  return CLASSES.filter((kindClass) => {
    const runs = run({ ...base, kindClass });
    const gave = runs.every((r) => !r.startsWith("error") && r !== "[]");
    return gave && runs.join("\n") !== all;
  });
}

export function probeModule(spec: Spec): ModuleOffers {
  const base = spec.state();
  const segments = spec.sentence(base);
  const variantList = variants(spec);
  const fields = LENS_MODULES[spec.key].sentence.fields;
  const hasFantastic = !!fields?.fantastic;
  const regionLink = !!fields?.region;
  const worlds: Record<string, string[]> = {};
  let eras: string[][] | string[];
  let eraRuns: string[][] | undefined;

  if (spec.family === "A") {
    const offered = offeredEras(spec.key);
    const codes = LENS_ERAS.map((e) => e.code).filter((c) => offered.includes(c));
    const plain = new Map<string, string>();
    const fantastic = new Map<string, string>();
    const further = new Map<string, string>();
    for (const era of codes) {
      plain.set(era, signature(spec, variantList, { ...base, era, fantastic: false }));
      if (hasFantastic) fantastic.set(era, signature(spec, variantList, { ...base, era, fantastic: true }));
      worlds[era] = hasFantastic && fantastic.get(era) !== plain.get(era) ? ["plain", "fantastic"] : ["plain"];
      const more = hasFantastic ? furtherWorlds(spec, [era]).map((w): [string, string] => [w, signature(spec, variantList, { ...base, era, fantastic: w })]) : [];
      further.set(era, JSON.stringify(more));
      worlds[era].push(...more.filter(([, sig]) => sig !== plain.get(era) && sig !== fantastic.get(era)).map(([w]) => w));
    }
    const runs: string[][] = [];
    for (const era of codes) {
      const last = runs[runs.length - 1];
      const previous = last?.[last.length - 1];
      // Adjacent eras merge when neither world ever differs between them.
      if (previous && plain.get(previous) === plain.get(era) && fantastic.get(previous) === fantastic.get(era) && further.get(previous) === further.get(era)) last.push(era);
      else runs.push([era]);
    }
    eras = runs;
  } else {
    const offered = offeredGenres(spec);
    const bands = ["fantasy", "steam", "modern", "scifi"].filter((g) => offered.includes(g));
    for (const genre of bands) {
      // Batch 7c: the steam age's genre is steampunk alone; a realistic steam age is the industrial and modern band.
      if (genre === "steam" && spec.key !== "realms") {
        worlds[BAND_LABEL[genre]] = ["fantastic"];
        continue;
      }
      const state = { ...base, genre: genre === "steam" ? "modern" : genre, ...("era" in base ? { era: BAND_ERA[genre] } : {}) };
      const off = signature(spec, variantList, { ...state, fantastic: false });
      const on = hasFantastic ? signature(spec, variantList, { ...state, fantastic: true }) : off;
      worlds[BAND_LABEL[genre]] = on !== off ? ["plain", "fantastic"] : ["plain"];
      const bandEras = genre === "modern" ? ["MO"] : genre === "scifi" ? ["NF", "IS"] : [];
      if (hasFantastic) for (const w of furtherWorlds(spec, bandEras)) { const sig = signature(spec, variantList, { ...state, ...("era" in base && genre === "scifi" && w === "cyberpunk" ? { era: "nearFuture" } : {}), fantastic: w }); if (sig !== off && sig !== on) worlds[BAND_LABEL[genre]].push(w); }
    }
    eras = bands.map((g) => BAND_LABEL[g]);
    if (spec.key === "realms") {
      const realmEras = REALM_ERAS.map((e) => e.key);
      const GENRE_OF: Record<string, string> = { ancient: "fantasy", medieval: "fantasy", earlyModern: "fantasy", steamAge: "modern", modern: "modern", nearFuture: "scifi", interstellar: "scifi" };
      const sigs = realmEras.map((era) => ({
        era,
        sig: signature(spec, variantList, { ...base, era, genre: GENRE_OF[era], fantastic: false }) + signature(spec, variantList, { ...base, era, genre: GENRE_OF[era], fantastic: true }),
      }));
      eraRuns = [];
      for (const { era, sig } of sigs) {
        const prev = sigs[sigs.findIndex((s) => s.era === era) - 1];
        const last = eraRuns[eraRuns.length - 1];
        if (prev && prev.sig === sig) last.push(era);
        else eraRuns.push([era]);
      }
    }
  }

  let views: string[] | undefined;
  // Northern Europe brief 5a: where a module has the nations as cultures of its own there are no views over Celtic.
  if (regionLink && offeredCultures(spec).includes("celtic") && !offeredCultures(spec).includes("welsh")) {
    views = [];
    // Kinds vary the runs; the culture is Celtic, so only the kinds (and the defaults) apply.
    const kindsOnly = [{} as State, ...spec.kinds.flatMap((field) => ids(segments, field).map((id): State => ({ [field]: id })))];
    const celtic = (region: string | undefined): string => signature(spec, kindsOnly, { ...base, culture: "celtic", region });
    const none = celtic(undefined);
    if (celtic("WAL") !== none) views.push("welsh");
    if (["SBL", "SLO", "SHH", "NSI"].some((r) => celtic(r) !== none)) views.push("scottish");
    if (celtic("COR") !== none) views.push("cornish");
  }
  // Place modules split brief §7: the colonial traditions offered as cultures, per where: those whose names differ from General's there.
  let colonial: Record<string, string[]> | undefined;
  if (fields?.where) {
    colonial = {};
    const kindsOnly = [{} as State, ...spec.kinds.flatMap((field) => ids(segments, field).map((id): State => ({ [field]: id })))];
    for (const where of ["new", "settled"]) {
      const general = signature(spec, kindsOnly, { ...base, where, culture: "general" });
      // A colonial tradition is a culture only where its part exists (Phoenician has no part 2a) and the names differ from General's.
      const part = where === "new" ? "2" : "2a";
      // A colonial tradition the module has as a culture of its own (German, in the batch 5a modules) is not offered as a colonial one.
      colonial[where] = COLONIAL_CULTURES.filter((c) => {
        if (offeredCultures(spec).includes(c.key)) return false;
        const tradition = WILDS_DATA.settlementLink.cultureToColonial[c.key];
        return typeof tradition === "string" && isTraditionAvailable(tradition, part) && signature(spec, kindsOnly, { ...base, where, culture: c.key }) !== general;
      }).map((c) => c.key);
    }
  }
  return { family: spec.family, eras, worlds, ...(views ? { views } : {}), ...(colonial ? { colonial } : {}), ...(eraRuns ? { eraRuns } : {}), ...(hasClasses(spec.key) ? { classes: offeredClasses(spec) } : {}) };
}

export function buildOffers(): { _about: string; modules: Record<string, ModuleOffers> } {
  const modules: Record<string, ModuleOffers> = {};
  for (const spec of specs()) modules[spec.key] = probeModule(spec);
  return {
    _about:
      "Generated by `npm run offers` (scripts/make-lens-offers.mjs), never edited by hand. For each family A and B module: which eras, worlds and region views can change its names (one sentence brief §5.2); for the wild lands and seas and coasts modules, which classes do (place modules split brief §6).",
    modules,
  };
}

export const probeSpecs = specs;
export const probeOfferedCultures = offeredCultures;
