// The clauses the place-name modules share with settlement names (urban brief §3): a native culture's region, era and land, an incoming people's tradition, setting and land, and the slot choices.

import { type Biome, BRITAIN } from "../../biomes";
import { COLONIAL_TRADITIONS, type ColonialPart, colonialContexts, isTraditionAvailable } from "../../colonialShapes";
import { ALIEN_CHOICES, explorersPhrase, incomersPhrase, regionPhrase, UNKNOWN_COUNTRY } from "../../colonialSentence";
import { CONTEXT_PHRASES, contextPhrasesFor } from "../../colonialWording";
import type { RecipeSettings } from "../../names/recipe";
import type { PlaceLand } from "../../names/placeRun";
import type { ResolvedSlot } from "../../names/engine";
import { chooseNames, chooseSlotSource, namesClosing, slotSentence, type SlotPart, type SlotSources, usesOwnNames } from "../../names/slotSentence";
import { PLACE_SHAPE_REGIONS } from "../../placeShapes";
import { cultureUsesBiomes, eraUsesLand, findCulture, findEra, INTERSTELLAR_ERA, WORLD_CULTURES } from "../../world/engine";
import type { NoteFolder } from "../folder";
import { chooseLand, chooseSpace, DEFAULT_LAND, landClause, spaceClause } from "../land";
import type { ModuleContext, SentenceChoice, SentenceLink, SentenceSegment } from "../types";

export const BRITISH = "britain";

/** What a native place name is asked for with. Each culture keeps its own era and land. */
export interface NativeChoices {
  culture: string;
  eras: Record<string, string>;
  /** British only: a place-shape region; undefined is all of Britain. */
  region: string | undefined;
  /** By `nativeLandKey`. */
  lands: Record<string, PlaceLand>;
}

/** What an incoming people's place name is asked for with. */
export interface IncomerChoices {
  /** Undefined is General. */
  tradition: string | undefined;
  context: string | undefined;
  aliens: boolean;
  land: PlaceLand;
}

export const freshIncomers = (part: ColonialPart): IncomerChoices => ({ tradition: undefined, context: CONTEXT_PHRASES[part][0][0], aliens: false, land: DEFAULT_LAND });

export const cultureChoices = (): SentenceChoice[] => [{ id: BRITISH, label: "British" }, ...WORLD_CULTURES.map((c) => ({ id: c.id, label: c.label, title: c.guide }))];

export const withRegion = (label: string, code: string | undefined): string => {
  const region = PLACE_SHAPE_REGIONS.find((r) => r.code === code);
  return region ? `${label} · ${region.label}` : label;
};

/** Where a native choice keeps its land: the Interstellar era has one, shared by every culture; undefined where the culture takes no land. */
export function nativeLandKey(o: Pick<NativeChoices, "culture" | "eras">): string | undefined {
  if (o.culture === BRITISH) return BRITISH;
  if (findEra(findCulture(o.culture), o.eras[o.culture]).id === INTERSTELLAR_ERA) return "interstellar";
  return cultureUsesBiomes(o.culture) ? o.culture : undefined;
}

export const nativeLand = (o: NativeChoices): PlaceLand => o.lands[nativeLandKey(o) ?? ""] ?? DEFAULT_LAND;

export const regionLink = (region: string | undefined): SentenceLink => ({
  field: "region",
  text: regionPhrase(region),
  title: "Region: weights the names towards it",
  choices: [{ id: undefined, label: "all of Britain" }, ...PLACE_SHAPE_REGIONS.map((r) => ({ id: r.code, label: regionPhrase(r.code), title: r.counties }))],
  current: region,
});

/** British "from ‹region›, set in ‹land›"; a world culture "from the ‹era› era, set in ‹land›". `words` comes first. */
export function nativeClauses(o: NativeChoices, words: string, ctx: ModuleContext): SentenceSegment[] {
  if (o.culture === BRITISH) return [`${words} from `, regionLink(o.region), ", set in ", ...landClause({ land: nativeLand(o), defaultPhrase: BRITAIN.phrase, part: "organic", britain: true }, ctx)];
  const world = findCulture(o.culture);
  const era = findEra(world, o.eras[world.id]);
  const out: SentenceSegment[] = words ? [words] : [];
  if (world.eras.length > 1) {
    out.push(" from the ", { field: "era", text: era.label, title: era.guide ?? "Era", choices: world.eras.map((e) => ({ id: e.id, label: e.label, title: e.guide })), current: era.id }, " era");
  }
  if (!eraUsesLand(world.id, era.id)) return out;
  out.push(", set in ");
  return [...out, ...(era.id === INTERSTELLAR_ERA ? spaceClause(nativeLand(o), ctx) : landClause({ land: nativeLand(o), defaultPhrase: "their homeland", part: "new-land" }, ctx))];
}

/** A choice in the native clauses, or undefined where the field isn't theirs. */
export function chooseNative<S extends NativeChoices>(state: S, field: string, id: string | undefined, ctx: ModuleContext): S | undefined {
  if (field === "region") return { ...state, region: id };
  if (field === "era") return id ? { ...state, eras: { ...state.eras, [state.culture]: id } } : state;
  if (field !== "terrain" && field !== "biome") return undefined;
  const key = nativeLandKey(state);
  if (key === undefined) return state;
  const land = (key === "interstellar" ? chooseSpace : chooseLand)(nativeLand(state), field, id, ctx);
  return { ...state, lands: { ...state.lands, [key]: land } };
}

/** "‹General explorers› in ‹wild and unsettled lands› across ‹any part› of ‹unknown country›", "‹General incomers› who are ‹ruling over the locals› across …". */
export function incomerClauses(o: IncomerChoices, part: ColonialPart, ctx: ModuleContext): SentenceSegment[] {
  const phrase = part === "2" ? explorersPhrase : incomersPhrase;
  const tradition = COLONIAL_TRADITIONS.find((t) => t.id === (o.tradition ?? "general"))!;
  const space = !!ctx.catalogue.find(o.land.biome)?.space;
  const contexts = contextPhrasesFor(part, space).filter(([id]) => colonialContexts(part).some((c) => c.id === id));
  const context = contexts.find(([id]) => id === o.context) ?? contexts[0];
  return [
    {
      field: "tradition",
      text: phrase(tradition.id, tradition.label),
      title: tradition.guide,
      choices: COLONIAL_TRADITIONS.filter((t) => isTraditionAvailable(t.id, part)).map((t) => ({ id: t.id, label: phrase(t.id, t.label), title: t.guide })),
      current: tradition.id,
    },
    part === "2" ? " in " : " who are ",
    { field: "context", text: context[1], title: colonialContexts(part).find((c) => c.id === context[0])?.label ?? "", choices: contexts.map(([id, label]) => ({ id, label })), current: context[0] },
    " across ",
    ...landClause({ land: o.land, defaultPhrase: UNKNOWN_COUNTRY, part: part === "2" ? "new-land" : "established", space: true }, ctx),
    ...(space
      ? [
          ", with ",
          {
            field: "aliens",
            text: ALIEN_CHOICES[o.aliens ? 1 : 0].label,
            title: "Alien life: whether native-people and local-god slots name aliens, and half of native places become alien places",
            choices: ALIEN_CHOICES.map((c) => ({ id: c.id, label: c.label })),
            current: o.aliens ? "on" : "off",
          },
        ]
      : []),
  ];
}

export function chooseIncomers<S extends IncomerChoices>(o: S, field: string, id: string | undefined, ctx: ModuleContext): S | undefined {
  if (field === "tradition") return { ...o, tradition: id === "general" ? undefined : id };
  if (field === "context") return { ...o, context: id };
  if (field === "aliens") return { ...o, aliens: id === "on" };
  if (field === "terrain" || field === "biome") return { ...o, land: chooseLand(o.land, field, id, ctx) };
  return undefined;
}

// ── Where the names in the slots come from (wizard retirement brief §3) ─────

const SLOT = "slot:";

/** The closing link of the main sentence, and the line beneath it where names are chosen slot by slot. */
export function slotClauses(part: SlotPart, sources: SlotSources, ctx: ModuleContext, people = false): { closing: SentenceSegment[]; second: SentenceSegment[][] } {
  const second = slotSentence(part, sources, { packs: ctx.packs.map((p) => p.name), lists: ctx.wordLists, people });
  return { closing: namesClosing(sources, people), second: second ? [second.map((s) => (typeof s === "string" ? s : { ...s, field: SLOT + s.field }))] : [] };
}

export function chooseSlot(part: SlotPart, sources: SlotSources, field: string, id: string | undefined): SlotSources | undefined {
  if (field === "names") return chooseNames(sources, id);
  return field.startsWith(SLOT) ? chooseSlotSource(sources, part, field.slice(SLOT.length), id) : undefined;
}

/** The slots an engine is given, with the notices of packs and lists that weren't found. Placeholders map nothing. */
export async function resolveSources(folder: NoteFolder, part: SlotPart, sources: SlotSources, recipe: RecipeSettings): Promise<{ slots: Record<string, ResolvedSlot>; notices: string[] }> {
  if (!usesOwnNames(part, sources)) return { slots: {}, notices: [] };
  const runner = await folder.runner();
  const slots = await runner.resolveSlotSources(recipe, part, sources, "");
  return { slots, notices: runner.getNotices() };
}

/** A land whose biome is a preset's "[[name]]" link, as the biome's path. */
export const linkedLand = async (folder: NoteFolder, land: PlaceLand, from: string): Promise<PlaceLand> => ({ ...land, biome: await folder.linkedBiome(land.biome, from) });

/** A run's biome: the engines take a built-in by id and one of the user's own whole. */
export const splitBiome = (biome: Biome | undefined, land: PlaceLand): { id: string | undefined; custom: Biome | undefined } => (biome?.custom ? { id: undefined, custom: biome } : { id: land.biome, custom: undefined });
