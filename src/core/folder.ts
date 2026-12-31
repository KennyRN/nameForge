// The names folder as the modules read it (brief §4): one reader for the length of one call, over the host's notes.
// It lists the packs, the biomes, and the safeguard and vocabulary notes the way the plugin's window does.

import { type BiomePackSource, isBiomePackContent, resolveBiomePacks } from "../biomePacks";
import { type Biome, type BiomeCatalogue, biomeCatalogue, BUILT_IN_BIOMES } from "../biomes";
import { BYNAMES_DATA } from "../bynames/engine";
import { isBynameSafeguardPackContent } from "../bynames/safeguardPacks";
import type { BynamePackInfo } from "../bynames/sentence";
import { GROUP_DATA, type GroupSafeguards } from "../groups/engine";
import { isGroupSafeguardPackContent } from "../groups/safeguardPacks";
import { defaultMonumentSafeguards, honoureesFromPack } from "../monuments/engine";
import { applyTemplate, isValidNamePackContent, isWordListContent, type MixPackIndexEntry, type NamesFileData, parseNamesFileContent } from "../nameParser";
import { compoundPartData, compoundTitles } from "../packs/compound";
import { REALM_DATA } from "../realms/engine";
import { isRealmSafeguardPackContent } from "../realms/safeguardPacks";
import { defaultRouteSafeguards, ROUTE_DATA, routeWordBlocked } from "../routes/engine";
import { isSettlementSafeguardPackContent } from "../settlement/safeguardPacks";
import { loadVocabulary } from "../settlement/vocabPacks";
import { TRIBAL_DATA } from "../tribes/engine";
import { isSafeguardPackContent, mergeSafeguards, parseSafeguardPack, type Safeguards } from "../tribes/safeguardPacks";
import { AIR_LAND, VESSEL_DATA, type VesselModule } from "../vessels/engine";
import { isVesselSafeguardPackContent } from "../vessels/safeguardPacks";
import { RecipeRunner, type TakeoverTargets } from "./recipeRunner";
import type { CoreEnv, NoteRef, NotesSource } from "./types";

type Lists = { block: string[]; flag: string[]; flagListBlocks: boolean };
type Guards = { safeguards?: GroupSafeguards; notices: string[] };
export interface Settings { faithfulness: number; strictness: number }

/** Reads each note, list and pack once; a new one is made for every call, since the user may have edited a note. */
export class NoteFolder {
  private readonly made = new Map<string, unknown>();

  constructor(
    readonly source: NotesSource,
    readonly env: CoreEnv,
    readonly settings: Settings,
  ) {}

  private once<T>(key: string, make: () => T): T {
    if (!this.made.has(key)) this.made.set(key, make());
    return this.made.get(key) as T;
  }

  notes(): Promise<NoteRef[]> {
    return this.once("notes", async () => this.source.list());
  }

  /** A note's text, or null where it can't be read. */
  read(note: NoteRef): Promise<string | null> {
    return this.once(`read ${note.path}`, async () => {
      try {
        return await note.read();
      } catch {
        return null;
      }
    });
  }

  /** The note a link names. */
  async resolve(link: string, from: string): Promise<NoteRef | undefined> {
    if (this.source.resolve) return this.source.resolve(link, from);
    const notes = await this.notes();
    return notes.find((n) => n.path === link || n.path === `${link}.md`) ?? notes.find((n) => n.basename === link);
  }

  async contents(): Promise<{ note: NoteRef; content: string }[]> {
    const out: { note: NoteRef; content: string }[] = [];
    for (const note of await this.notes()) {
      const content = await this.read(note);
      if (content !== null) out.push({ note, content });
    }
    return out;
  }

  // ── Biomes ────────────────────────────────────────────────────────────────

  /** The user's biomes, resolved, with the problems found in their notes. */
  biomes(): Promise<{ biomes: Biome[]; problems: string[] }> {
    return this.once("biomes", async () => {
      const sources: BiomePackSource[] = (await this.contents()).filter((c) => isBiomePackContent(c.content)).map((c) => ({ path: c.note.path, content: c.content }));
      return resolveBiomePacks(sources);
    });
  }

  /** Every biome list and lookup: the built-ins' own catalogue where the folder has no biomes. */
  catalogue(): Promise<BiomeCatalogue> {
    return this.once("catalogue", async () => {
      const { biomes } = await this.biomes();
      return biomes.length === 0 ? BUILT_IN_BIOMES : biomeCatalogue(biomes);
    });
  }

  /** The catalogue an engine is given: a biome's `//` pack lines resolved to draws, since engines read no notes. */
  readyCatalogue(): Promise<BiomeCatalogue> {
    return this.once("ready", async () => {
      const { biomes } = await this.biomes();
      if (!biomes.some((b) => b.custom && b.packLines && !b.packDraws)) return this.catalogue();
      const runner = await this.runner();
      return biomeCatalogue(await Promise.all(biomes.map((b) => (b.custom && b.packLines && !b.packDraws ? runner.withPackDraws(b, b.custom.path) : b))));
    });
  }

  /** The path of the biome a preset links as "[[name]]"; any other setting as it is. */
  async linkedBiome(biome: string | undefined, from: string): Promise<string | undefined> {
    if (!biome?.startsWith("[[")) return biome;
    const name = biome.slice(2, -2);
    const target = await this.resolve(name, from);
    return (await this.biomes()).biomes.find((b) => b.custom?.path === target?.path || b.label === name)?.custom?.path;
  }

  // ── Packs ─────────────────────────────────────────────────────────────────

  /** A pack with its template's settings under its own. */
  async withTemplate(path: string, parsed: NamesFileData): Promise<{ parsed: NamesFileData; error?: string }> {
    if (!parsed.templateOf) return { parsed };
    const note = await this.resolve(parsed.templateOf, path);
    const content = note ? await this.read(note) : null;
    return applyTemplate(parsed, content !== null ? parseNamesFileContent(content) : undefined);
  }

  /** Every name pack in the folder, templates applied. */
  packIndex(): Promise<MixPackIndexEntry[]> {
    return this.once("packs", async () => {
      const index: MixPackIndexEntry[] = [];
      for (const { note, content } of await this.contents()) {
        try {
          if (isValidNamePackContent(content)) index.push({ path: note.path, parsed: parseNamesFileContent(content) });
        } catch {
          continue;
        }
      }
      for (const entry of index) {
        if (!entry.parsed.templateOf) continue;
        const resolved = await this.withTemplate(entry.path, entry.parsed);
        entry.parsed = resolved.parsed;
        if (resolved.error) entry.templateError = resolved.error;
      }
      return index;
    });
  }

  /** The packs a module may draw a person's name from, with their headings, A to Z. */
  namePacks(): Promise<BynamePackInfo[]> {
    return this.once("name packs", async () =>
      (await this.packIndex())
        .filter((e) => !e.parsed.template && ["breakdownPack", "listPack", "compoundPack", "mixPack"].includes(e.parsed.packType))
        .map((e) => ({
          name: e.path.split("/").pop()!.replace(/\.md$/i, ""),
          headings: e.parsed.packType === "compoundPack" ? compoundTitles(compoundPartData(e.parsed)) : (e.parsed.sectioned?.sections ?? []).map((s) => s.name),
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    );
  }

  /** The word lists in the folder, by file name, A to Z. */
  async wordLists(): Promise<string[]> {
    return (await this.contents()).filter((c) => isWordListContent(c.content)).map((c) => c.note.basename).sort((a, b) => a.localeCompare(b));
  }

  async runner(targets?: TakeoverTargets, catalogue?: BiomeCatalogue): Promise<RecipeRunner> {
    return new RecipeRunner(this, this.env.yaml, this.settings, await this.packIndex(), targets, catalogue ?? (await this.catalogue()));
  }

  /** A name pack's draw, by its file name. */
  async packDraw(name: string): ReturnType<RecipeRunner["packDraw"]> {
    const own = (await this.packIndex()).find((e) => e.path.split("/").pop() === `${name}.md`);
    return (await this.runner()).packDraw(name, own?.path ?? `${name}.md`);
  }

  // ── Safeguards and vocabulary ─────────────────────────────────────────────

  private async guards(is: (content: string) => boolean, own: Lists): Promise<Guards> {
    const packs = (await this.contents()).filter((c) => is(c.content)).map((c) => parseSafeguardPack(c.content));
    if (packs.length === 0) return { notices: [] };
    const { notices, block, flag, flagBlocks } = mergeSafeguards({ blockList: own.block, flagList: own.flag, flagListBlocks: own.flagListBlocks }, packs);
    return { safeguards: { block, flag, flagListBlocks: flagBlocks }, notices };
  }

  /** The settlement safeguard notes, merged with a module's own lists (routes' by default). */
  settlementGuards(own: Lists = ROUTE_DATA.safeguards): Promise<Guards> {
    return this.guards(isSettlementSafeguardPackContent, own);
  }
  groupGuards(): Promise<Guards> {
    return this.guards(isGroupSafeguardPackContent, GROUP_DATA.safeguards);
  }
  bynameGuards(): Promise<Guards> {
    return this.guards(isBynameSafeguardPackContent, BYNAMES_DATA.safeguards);
  }
  realmGuards(): Promise<Guards> {
    return this.guards(isRealmSafeguardPackContent, REALM_DATA.safeguards);
  }
  vesselGuards(module?: VesselModule): Promise<Guards> {
    return this.guards(isVesselSafeguardPackContent, module === "aircraft" || module === "landVehicles" ? AIR_LAND.safeguards : VESSEL_DATA.safeguards);
  }
  async tribalGuards(): Promise<{ safeguards?: Safeguards; notices: string[] }> {
    const packs = (await this.contents()).filter((c) => isSafeguardPackContent(c.content)).map((c) => parseSafeguardPack(c.content));
    if (packs.length === 0) return { notices: [] };
    const { notices, ...safeguards } = mergeSafeguards(TRIBAL_DATA.safeguards, packs);
    return { safeguards, notices };
  }
  /** Monuments' guards, with the people the user's notes honour. */
  async monumentGuards(): Promise<Guards & { honourees: string[] }> {
    const guards = await this.settlementGuards(defaultMonumentSafeguards());
    const honourees = (await this.contents()).filter((c) => isSettlementSafeguardPackContent(c.content)).flatMap((c) => honoureesFromPack(c.content));
    return { ...guards, honourees };
  }

  /** The shared word pools with the folder's vocabulary notes, blocked words dropped. */
  async vocabulary(safeguards: GroupSafeguards = defaultRouteSafeguards(), blocked: (word: string, guards?: GroupSafeguards, pool?: string) => boolean = routeWordBlocked) {
    const notes = (await this.contents()).map(({ note, content }) => ({ basename: note.basename, read: async () => content }));
    return loadVocabulary(notes, (word, pool) => blocked(word, safeguards, pool));
  }
}
