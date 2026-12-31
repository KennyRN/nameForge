// Place modules split brief §4: sources. A focused place module's kind may borrow names from the
// retired engines (the British shapes with a region, the colonial patterns of part 2 or 2a), restricted
// to the generics or groups that fit the kind, or delegate whole to another engine (settlement names,
// the river engine). This is the one place that resolves a draw; no engine keeps a copy. Obsidian-free;
// every roll comes from the stream the module passes in.

import { isRealPlace } from "../realPlaces";
import { sourceShareFactor } from "../tableData";
import { SIX_D_TOWNS, foreignGod, hashText, unfitTown } from "../sixD";
import { mulberry32 } from "../markov";
import { legacyWeightOf } from "../northData";
import { MIX_HALVES } from "../tier6a";
import { lensErasFor } from "../lens";
import LENS from "../data/lens.json";
import { generatePlaceNames, type ResolvedSlot } from "../names/engine";
import { britishPlaceNamesRecipe, colonialPlaceNamesRecipe } from "../names/recipe";
import { generateRiverNames, type RiverSetting } from "../rivers/engine";
import { generateSettlementNames, type SettlementNamesOptions } from "../settlement/names";
import type { SizeKey } from "../settlement/data";
import { INTERSTELLAR_ERA, WORLD_CULTURES } from "../world/engine";
import { isTraditionAvailable } from "../colonialShapes";
import { WILDS_DATA } from "../wilds/engine";
import lens from "../data/lens.json";
import { fillSlots, registerResolver, type FillRequest } from "../fill";
import { spaceBiomeFor } from "../biomes";
import { hasRealmTowns, realmTown } from "../realms/towns";
import type { SpaceScale } from "../space/scale";
import { groupsAtScale } from "./space";

export type PlaceWhere = "home" | "new" | "settled";

/** A kind's whole delegation: names come from another engine, and the shares are ignored (§4.1). */
export type KindDelegate =
  | { engine: "settlement"; sizes: SizeKey[] }
  | { engine: "rivers" };

/** The `sources` entry of a kind in a module's table (§4.1). */
export interface KindSources {
  /** Home: British generics (place-shapes.json ids) drawn with the region. */
  native?: { generics: string[] };
  /** New and settled: colonial groups (every generic of each) and generics of the part 2 or 2a patterns. */
  colonial?: { groups?: string[]; generics?: string[] };
  delegate?: KindDelegate;
  /** Stars and space (§5.5): a share for a where that replaces the shared one (every kind is all source, so 1). */
  share?: Partial<Record<"home" | "new" | "settled", number>>;
}

export interface SourceShares {
  home: { source: "native"; share: number; cultures: string[] };
  new: { source: "colonial"; part: "2"; share: number };
  settled: { source: "colonial"; part: "2a"; share: number };
}

/** The shares and the cultures the native source serves: data, in lens.json (`sourceShares`). */
export const SOURCE_SHARES = (lens as unknown as { sourceShares: SourceShares }).sourceShares;

/** What a draw needs to know about the batch it belongs to. */
export interface SourceContext {
  where: PlaceWhere;
  /** Second pass (brief §12): the state's era code, so a culture's place fills read the settlement era that covers it (Egyptian modern fills are not pharaonic). */
  eraCode?: string;
  /** The module's culture key (a legacy key such as `norman-british`, `celtic`, `norse`). */
  culture: string;
  /** Home only: a place-shape region code for the British shapes. */
  region?: string;
  /** `invented` passes through to the source: its slots are filled as the caller resolves them (default none: built-in lists, else placeholders). */
  people?: "real" | "generated" | "placeholders" | "invented";
  /** Series mode draws from own shapes only. */
  series?: boolean;
  /** Shared tables brief §14.2: the filler will name the people, so the native source's "[personal name]" is marked as an old one ("[old personal name]"). */
  oldNames?: boolean;
  /** Stars and space: the scale this name is drawn at. The colonial source then runs under that scale's space biome, restricted to the kind's groups there. */
  scale?: SpaceScale;
  /** Brief 5b: a non-core culture's place fills read the settlement names they read before the batch (rule 1), not the six new world cultures. */
  legacySettlement?: boolean;
  /** Brief 6a: the place is for a culture outside the batch, which never reads the batch's settlement names. */
  noBatchSettlement?: boolean;
  /** The batch's stream. */
  rng: () => number;
  /** Slots resolved by the caller for the source's renderer; absent is the engines' own default. */
  slots?: Record<string, ResolvedSlot>;
}

const seedFrom = (rng: () => number): number => Math.floor(rng() * 4294967296) >>> 0;

/** §3.2: a culture's colonial tradition, drawn by weight where the entry has two; `undefined` for none, "general" for the general one. */
export function colonialTraditionOf(culture: string, rng: () => number): string | undefined {
  const link = WILDS_DATA.settlementLink;
  const entry = link.cultureToColonial[culture];
  if (entry === undefined) return undefined;
  if (typeof entry === "string") return entry;
  const total = entry.reduce((sum, e) => sum + e.weight, 0);
  let roll = rng() * total;
  for (const e of entry) {
    roll -= e.weight;
    if (roll < 0) return e.tradition;
  }
  return entry[entry.length - 1].tradition;
}

/** Whether a culture has a colonial tradition at all (§3.2). */
export const hasColonialTradition = (culture: string): boolean => {
  const link = WILDS_DATA.settlementLink;
  return culture in link.cultureToColonial;
};

/** The source a kind could draw from in this state, before any roll: native at home for a British culture, colonial for new and settled for a culture with a tradition. */
export function sourceFor(kind: KindSources, ctx: Pick<SourceContext, "where" | "culture">): "native" | "colonial" | undefined {
  if (ctx.where === "home") return kind.native && SOURCE_SHARES.home.cultures.includes(ctx.culture) ? "native" : undefined;
  return kind.colonial && hasColonialTradition(ctx.culture) ? "colonial" : undefined;
}

/** Sibling-distinctness brief: a culture that reads the British native source along with its siblings takes it at its legacy weight (lens.json `shares.legacy`). */
const shareOf = (where: PlaceWhere, kind?: KindSources, culture?: string): number => (kind?.share?.[where] ?? SOURCE_SHARES[where].share) * (where === "home" && !(culture && OWN_SETTLEMENT_ONLY.has(culture)) ? legacyWeightOf(culture) ?? 1 : 1) * sourceShareFactor();

/** One name from a source, or undefined where it can give nothing for this kind and state. */
export function drawFromSource(kind: KindSources, source: "native" | "colonial", ctx: SourceContext): string | undefined {
  const slots = ctx.slots ?? {};
  try {
    if (source === "native") {
      const recipe = britishPlaceNamesRecipe(ctx.region);
      const result = generatePlaceNames({ recipe, slots, count: 1, seed: seedFrom(ctx.rng), only: { generics: kind.native!.generics } });
      const text = result.names[0]?.text;
      return ctx.oldNames ? text?.replace(/\[personal name\]/gi, "[old personal name]") : text;
    }
    const tradition = colonialTraditionOf(ctx.culture, ctx.rng);
    const part = ctx.where === "new" ? "new-land" : "established";
    // A tradition that exists only in the other part (Chinese, say, is a part 2a tradition) gives this part nothing.
    if (tradition !== undefined && tradition !== "general" && !isTraditionAvailable(tradition, ctx.where === "new" ? "2" : "2a")) return undefined;
    if (ctx.scale) {
      // §5.5: under a space biome of the scale, from the kind's groups that live there.
      const groups = groupsAtScale(kind, ctx.scale);
      if (groups.length === 0) return undefined;
      const recipe = colonialPlaceNamesRecipe(part, tradition === "general" ? undefined : tradition, undefined, spaceBiomeFor(ctx.scale).id);
      const result = generatePlaceNames({ recipe, slots, count: 1, seed: seedFrom(ctx.rng), only: { groups } });
      return result.names[0]?.text;
    }
    const recipe = colonialPlaceNamesRecipe(part, tradition === "general" ? undefined : tradition, undefined);
    const result = generatePlaceNames({ recipe, slots, count: 1, seed: seedFrom(ctx.rng), only: kind.colonial });
    return result.names[0]?.text;
  } catch (e) {
    // A filter that leaves nothing (no generic fits the state) gives nothing; any other error is real.
    if (e instanceof Error && e.message.startsWith("No eligible")) return undefined;
    throw e;
  }
}

/** Shared tables brief §14.3: the biome a folk fill is drawn in: the state's own, else temperate for a British culture at home, else none (the folk's homeland). */
export function biomeForFill(biome: string | undefined, where: string | undefined, culture: string | undefined): string | undefined {
  if (biome && biome !== "any") return biome;
  return (where === undefined || where === "home") && culture !== undefined && SOURCE_SHARES.home.cultures.includes(culture) ? "temperate" : undefined;
}

/** Brief 5b: the cultures with settlement names of their own (world cultures); the British engine serves the English ones and Celtic. */
/** The world cultures batch 5b added. */
const NEW_WORLD_CULTURES = ["welsh", "cornish", "scottish", "irish", "scandinavian", "german", "french", "dutch", "italian", "spanish", "portuguese", "greek", "byzantine"];
const TIER6A_NEW_WORLD = ["french", "dutch", "italian", "spanish", "portuguese", "greek", "byzantine"];
const OWN_SETTLEMENT_CULTURES = ["welsh", "scottish", "irish", "cornish", "scandinavian", "german", "norse"];

/** The settlement names options a delegated settlement kind runs with, from the module's where and culture. */
export function settlementDelegateOptions(delegate: Extract<KindDelegate, { engine: "settlement" }>, ctx: SourceContext, size: SizeKey, seed: number): SettlementNamesOptions | undefined {
  const base = { size, count: 1, seed, wilds: false };
  if (ctx.where !== "home") {
    const found = colonialTraditionOf(ctx.culture, ctx.rng);
    // Stars and space: a station is named whatever the culture, so a culture with no tradition takes the General one.
    const tradition = found ?? (ctx.scale ? "general" : undefined);
    if (tradition === undefined) return undefined;
    if (tradition !== "general" && !isTraditionAvailable(tradition, ctx.where === "new" ? "2" : "2a")) return ctx.scale ? { ...base, setting: ctx.where === "new" ? "new-lands" : "settled-lands", biome: spaceBiomeFor(ctx.scale).id, aliens: false } : undefined;
    return {
      ...base,
      setting: ctx.where === "new" ? "new-lands" : "settled-lands",
      tradition: tradition === "general" ? undefined : tradition,
      ...(ctx.scale ? { biome: spaceBiomeFor(ctx.scale).id, aliens: false } : {}),
    };
  }
  // Northern Europe brief 5b §B1: Welsh, Scottish, Irish, Cornish, Scandinavian, German and Norse settlements are named by their own world culture (with the region).
  const own = !ctx.legacySettlement && OWN_SETTLEMENT_CULTURES.includes(ctx.culture) ? WORLD_CULTURES.find((c) => c.id === ctx.culture) : undefined;
  if (own) return { ...base, setting: "native", culture: own.id, era: own.eras.find((e) => e.id !== INTERSTELLAR_ERA)?.id, region: ctx.region };
  if (SOURCE_SHARES.home.cultures.includes(ctx.culture) || ctx.culture === "general") return { ...base, setting: "native", culture: "britain", region: SOURCE_SHARES.home.cultures.includes(ctx.culture) ? ctx.region : undefined };
  const world = WORLD_CULTURES.find((c) => c.id === ctx.culture);
  // Brief 5b rule 1: before the batch Scandinavian and German had no settlement names of their own (a non-core culture's fills still don't read them).
  if (!world || (ctx.legacySettlement && NEW_WORLD_CULTURES.includes(world.id))) return undefined;
  // Brief 6a: the batch's settlement names are read by the batch's cultures only (no other culture's places move).
  if (ctx.noBatchSettlement && TIER6A_NEW_WORLD.includes(world.id)) return undefined;
  // Second pass (brief §12): the world era that covers the state's era, else the first.
  const covering = ctx.eraCode && OWN_SETTLEMENT_ONLY.has(ctx.culture) ? world.eras.find((e) => e.id !== INTERSTELLAR_ERA && lensErasFor("placeShapes", e.id, world.id).includes(ctx.eraCode!)) : undefined;
  return { ...base, setting: "native", culture: world.id, era: (covering ?? world.eras.find((e) => e.id !== INTERSTELLAR_ERA))?.id };
}

/** The river engine's setting for the module's where (§5.4): British at home for a British culture, else new-land or established. */
export function riverSettingFor(ctx: Pick<SourceContext, "where" | "culture">): RiverSetting {
  if (ctx.where === "home" && SOURCE_SHARES.home.cultures.includes(ctx.culture)) return "british";
  return ctx.where === "new" ? "new-land" : "established";
}

function drawFromDelegate(delegate: KindDelegate, ctx: SourceContext): string | undefined {
  if (delegate.engine === "rivers") {
    const setting = riverSettingFor(ctx);
    const result = generateRiverNames({ setting, region: setting === "british" ? ctx.region : undefined, count: 1, seed: seedFrom(ctx.rng), sourced: true, ...(ctx.where === "home" ? { noNative: true } : {}) });
    return result.names[0]?.text;
  }
  const size = delegate.sizes[Math.floor(ctx.rng() * delegate.sizes.length)] ?? "any";
  let name: string | undefined;
  // Shared tables brief §13.2 item 3: a delegated settlement name never stacks a linking "-by-" or "-with-" ("Kiln-by-Ridge") onto a feature; drawn again.
  for (let attempt = 0; attempt < 8; attempt++) {
    const options = settlementDelegateOptions(delegate, ctx, size, seedFrom(ctx.rng));
    if (!options) return undefined;
    try {
      // Brief 8 §31.4: the settlement lean is the settlement names module's own; a place module's delegated settlement draws as before.
      name = generateSettlementNames({ ...options, extras: [] }).names[0]?.text;
    } catch (e) {
      if (e instanceof Error && e.message.startsWith("No eligible")) return undefined;
      throw e;
    }
    if (name === undefined || !/-(by|with)-/.test(name)) break;
  }
  return name;
}

/**
 * One name for a kind (§4.1). Series draws own shapes only; a delegated kind goes to its engine and
 * ignores the shares; otherwise the first roll picks the source by the share, and each side falls back
 * to the other when it gives nothing. `own` draws from the module's own shapes (undefined when the
 * kind has none).
 */
export function drawKind(kind: KindSources, ctx: SourceContext, own: () => string | undefined): string | undefined {
  if (ctx.series) return own();
  if (kind.delegate) return drawFromDelegate(kind.delegate, ctx) ?? own();
  const source = sourceFor(kind, ctx);
  if (!source) return own();
  if (ctx.rng() < shareOf(ctx.where, kind, ctx.culture)) return drawFromSource(kind, source, ctx) ?? own();
  return own() ?? drawFromSource(kind, source, ctx);
}

// ── The filler's place and river sources (shared tables brief §5.2) ──────────────────────────────

/** Brief 5b: the cultures whose place fills read the new settlement names: the core seven and Celtic. */
const CORE_FILL = new Set(["anglo-saxon", "norman-british", "norse", "german", "welsh", "scottish", "irish", "cornish", "scandinavian", "celtic", "french", "dutch", "italian", "spanish", "portuguese", "greek", "byzantine", "iberian", "greek-byzantine"]);

/** "[place]", "[town]", "[homeland place name]": a settlement name of the state's culture at home, one word or two. */
function fillPlace(culture: string, region: string | undefined, rng: () => number, oneWord = false, eraCode?: string, after?: string): string | undefined {
  // Second pass (brief §12 §6): after "of", "to", "over" a place that is itself "X of Y" takes its article ("Inn of the Mountain of Rashid") or is drawn again.
  const nests = (OWN_SETTLEMENT_ONLY.has(culture) || !!MIX_HALVES[culture]) && !!after && /\b(?:of|to|from|over|above|beyond|off|beside|behind|in|at|near|by|beneath|under|for)\b/i.test(after);
  // Shared tables brief §13.2 item 2: the culture's settlement names, else those of the nearest lens-family culture that has some, else General.
  // A second place in one name wants a single word; a culture whose settlement names are all compounds takes a two-word one rather than leave the bracket.
  // A culture outside the batch draws as it always did (one limit, six attempts).
  const own = OWN_SETTLEMENT_ONLY.has(culture) || !!MIX_HALVES[culture];
  for (const limit of oneWord ? (own ? [1, 2] : [1]) : [OWN_SETTLEMENT_ONLY.has(culture) ? 3 : 2]) {
    for (const candidate of placeCultures(culture)) {
      const tries = oneWord && own ? 12 : 6;
      for (let attempt = 0; attempt < tries; attempt++) {
        const name = drawFromDelegate({ engine: "settlement", sizes: ["any"] }, { where: "home", culture: candidate, region, rng, eraCode, legacySettlement: !CORE_FILL.has(culture), noBatchSettlement: !TIER6A_NEW_WORLD.includes(culture) && !MIX_HALVES[culture] });
        if (name === undefined) break; // this culture has no settlement names
        // Brief 5b §12.3: a well-known real place ("Bath") is drawn again.
        if (name.split(/\s+/).length > limit || isRealPlace(name)) continue;
        // A name that starts "At the" or "Where" is a sentence, not a place to put in another name ("Chiefdom of At the Forest").
        if (own && /^(At the|Where|Under the|Beside the|Near the)\b/.test(name)) continue;
        if (nests && / of /.test(name) && attempt < tries - 2) continue;
        return nests && /^[A-Z][A-Za-z'-]+ of /.test(name) ? `the ${name}` : name;
      }
    }
  }
  return undefined;
}

const LENS_CULTURES = LENS.cultures as { key: string; keys: string[]; family: string | null }[];
/** Northern Europe brief 5a: the Norse and Celtic lens cultures read through Scandinavian and the Celtic nations here, so another culture's nearest-family order is what it was. */
const FOLDED = new Set(["norse", "celtic"]);
/** The world cultures whose places come from their own settlement names alone (every one that has them, bar the Celtic nations and the British engine's). */
const OWN_SETTLEMENT_ONLY = new Set(["roman", "slavic", "egyptian", "bantu", "ethiopian", "west-african", "arabic-persian", "turkic", "mongol", "arabic", "persian", "french", "dutch", "italian", "spanish", "portuguese", "greek", "byzantine", "indian", "chinese", "japanese", "korean", "aztec", "maya", "andean", "polynesian", "american", "iberian", "greek-byzantine"]);
/** The cultures whose settlement names fill a place, nearest first: the culture, its lens keys, its family, then General. */
export function placeCultures(culture: string): string[] {
  // Second pass (brief §12): a culture that has settlement names of its own fills its places from them only, and a mix from its own halves'; the family's names are another culture's.
  if (MIX_HALVES[culture]) return [...(WORLD_CULTURES.some((c) => c.id === culture) ? [culture] : []), ...MIX_HALVES[culture]];
  if (OWN_SETTLEMENT_ONLY.has(culture) && WORLD_CULTURES.some((c) => c.id === culture)) return [culture];
  // Northern Europe brief 5a: German places are not Norse ones ("Ox Fjord"): its own, then the general ones.
  if (culture === "german") return ["german", "general"];
  const keysOf = (c: { key: string; keys: string[] }) => [c.key, ...c.keys, ...(c.key === "scandinavian" ? ["norse"] : [])];
  const own = LENS_CULTURES.find((c) => !FOLDED.has(c.key) && (c.key === culture || c.keys.includes(culture) || (c.key === "scandinavian" && culture === "norse"))) ?? LENS_CULTURES.find((c) => c.key === culture);
  const mates = own?.family ? LENS_CULTURES.filter((c) => c !== own && !FOLDED.has(c.key) && c.family === own.family) : [];
  // Northern Europe brief 5a: a nation reads Celtic's settlement names (with its region) and Scandinavian reads Norse's before the family.
  const legacy = ["welsh", "scottish", "irish", "cornish"].includes(culture) ? "celtic" : culture === "scandinavian" ? "norse" : undefined;
  return [...new Set([culture, ...(legacy ? [legacy] : []), ...(own ? keysOf(own) : []), ...mates.flatMap(keysOf), "general"])];
}
/** The earlier period's culture for "[earlier or district name]": Anglo-Saxon for Norman & British, else the culture itself. */
const EARLIER: Record<string, string> = { "norman-british": "anglo-saxon" };

/** A delegated name may carry person brackets of its own ("[personal name]\'s Fleet"): they are filled here. */
const settled = (name: string | undefined, req: FillRequest): string | undefined => (name ? fillSlots(name, { culture: req.culture, era: req.era, region: req.region, mode: req.mode, rng: req.rng }) : undefined);
const unfitPlace = (name: string, culture: string): boolean => unfitTown(name, culture);
/** A drawn place whose own brackets are filled; one that still holds a bracket is drawn again (a few times). */
const placeFill = (draw: (rng?: () => number) => string | undefined, req: FillRequest): string | undefined => {
  let last: string | undefined;
  for (let attempt = 0; attempt < (req.settlementPlaces ? 12 : 6); attempt++) {
    last = settled(draw(), req);
    // A place that would read badly inside another name is replaced by another drawn from a stream seeded by the place, so that no draw of the batch's stream moves.
    // The five cultures of batch 6d draw again from the batch's own stream, as they did when their faults were first mended (see `townList`).
    const six = SIX_D_TOWNS.has(req.culture);
    // A place that is the whole name stands in no other name, so it has no fault and is left as drawn.
    const whole = req.rest !== undefined && req.rest.trim() === "";
    // Another culture's god is a fault wherever it stands, so it is replaced even as a whole name.
    if (!six && (!whole || (last !== undefined && foreignGod(last, req.culture))) && last !== undefined && !/\[/.test(last) && unfitPlace(last, req.culture)) {
      const faulty = last;
      for (let k = 1; k <= 12; k++) {
        const again = settled(draw(mulberry32(hashText(faulty) + k)), req);
        if (again !== undefined && !/\[/.test(again) && !unfitPlace(again, req.culture)) {
          last = again;
          break;
        }
      }
    }
    if (last !== undefined && !/\[/.test(last) && !isRealPlace(last) && !(six && unfitPlace(last, req.culture))) return last;
  }
  // Brief 5d §14.1 item 3: a place in a title, group, realm or craft name is a settlement's, never a person's: General's settlement names are the last resort.
  if (req.settlementPlaces && (req.mode === "real" || req.mode === "generated")) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const general = settled(fillPlace("general", req.region, req.rng, !!req.placeBefore), req);
      if (general !== undefined && !/\[/.test(general) && !isRealPlace(general)) return general;
    }
    return undefined;
  }
  // Northern Europe brief 5c §13.1: no bracket from a fill reaches another module's output in real or generated mode: a drawn name that still holds one gives way to a person's name.
  if (last !== undefined && (/\[/.test(last) || (SIX_D_TOWNS.has(req.culture) && unfitPlace(last, req.culture))) && (req.mode === "real" || req.mode === "generated")) {
    const bare = fillSlots(req.rng() < 0.5 ? "[surname]" : "[name]", { culture: req.culture, era: req.era, region: req.region, mode: req.mode, rng: req.rng });
    return /\[/.test(bare) ? undefined : bare;
  }
  return last;
};
/** Brief 5b §12.3: words that join and do not name a feature, so a name made of them and a fill alone has no generic of its own. */
const JOINING = new Set(["of", "the", "and", "on", "in", "at", "by", "upon", "with", "to", "a", "from", "for", "near", "off", "beside", "under", "over", "above", "below", "beyond", "past", "new", "old", "great", "little", "upper", "lower", "north", "south", "east", "west"]);
/** Whether the rest of a name already holds a word of its own besides joining words ("Hanse Quay", "Coast of"). */
const hasOwnWords = (rest: string | undefined): boolean => (rest ?? "").split(/[^A-Za-z]+/).some((w) => w.length > 1 && !JOINING.has(w.toLowerCase()));
function germanPlace(req: FillRequest): string | undefined {
  if (req.settlementPlaces) return undefined;
  // Brief 5b §12.3: a name takes one fill and one generic: with a feature word beside it (or another place fill) the German place is a bare name ("Becker").
  if (req.placeBefore || hasOwnWords(req.rest)) {
    const bare = fillSlots(req.rng() < 0.5 ? "[surname]" : "[name]", { culture: req.culture, era: req.era, region: req.region, mode: req.mode, rng: req.rng });
    return /\[/.test(bare) ? undefined : bare;
  }
  // Brief 5b: otherwise the German settlement names (the world culture) fill the place.
  return undefined;
}
registerResolver("place", (req) => {
  const found = (req.culture === "german" ? germanPlace(req) : undefined) ?? placeFill((r) => fillPlace(req.culture, req.region, r ?? req.rng, !!req.placeBefore, req.era, req.rest), req);
  // Brief 8 §46: a realm is never named for a phrase ("Lordship of Market Town of Hans").
  return found !== undefined && req.realmTowns && hasRealmTowns(req.culture) ? realmTown(found, req.culture, req.rest ?? "") : found;
});
registerResolver("earlierPlace", (req) => (req.culture === "german" ? germanPlace(req) : undefined) ?? placeFill(() => fillPlace(EARLIER[req.culture] ?? req.culture, req.region, req.rng, !!req.placeBefore) ?? fillPlace(req.culture, req.region, req.rng, !!req.placeBefore), req));
registerResolver("river", (req) => settled(drawFromDelegate({ engine: "rivers" }, { where: "home", culture: req.culture, region: req.region, rng: req.rng }), req));
