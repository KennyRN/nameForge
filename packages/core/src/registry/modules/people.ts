// The modules that may draw a name from the user's packs: bynames, named things, deities, sacred places, and peoples and tongues.

import { BYNAME_CULTURES_5C, bynameHistoryLabel, type BynameModule, type BynameOptions, generateBynames, moduleKinds } from "../../bynames/engine";
import { type BynameField, bynamePresetState, bynameSentence, type BynameSentenceState, bynameSentenceText, chooseByname, DEFAULT_BYNAME_STATE, effectiveLanguage, sectionRequest as bynameSectionRequest } from "../../bynames/sentence";
import { DEITY_CULTURES, DEITY_DATA, DEITY_KINDS, deityWordBlocked, generateDeityNames } from "../../deities/engine";
import { chooseDeity, chooseSacredPlace, DEFAULT_DEITY_STATE, DEFAULT_SACRED_PLACE_STATE, DEITIES_MODULE_KINDS, type DeityField, deityHistoryLabel, deityPresetModule, deitySentence, type DeitySentenceState, deitySentenceText, effectiveDeityState, sacredPlaceAsDeityState, type SacredPlaceField, sacredPlaceHistoryLabel, sacredPlaceSentence, type SacredPlaceSentenceState } from "../../deities/sentence";
import { mulberry32 } from "../../markov";
import { dialsOf } from "../../mixSentence";
import { generatePlaceNames } from "../../names/engine";
import { britishPlaceNamesRecipe } from "../../names/recipe";
import { generatePeopleRows, parseTypedNames, PEOPLE_CULTURES, PEOPLES_DATA } from "../../peoples/engine";
import { choosePeoples, DEFAULT_PEOPLE_STATE, normalisePeoples, type PeopleField, peopleHistory, peopleSectionRequest, peopleSentence, type PeopleSentenceState, peopleSentenceText } from "../../peoples/sentence";
import { generateRealmNames } from "../../realms/engine";
import { SECTION_LABELS } from "../../sections";
import { findThingCulture, findThingKind, generateThingNames, type ThingModule, THINGS_DATA, thingWordBlocked } from "../../things/engine";
import { chooseThings, DEFAULT_THING_STATE, normaliseThings, ownerSectionRequest, type ThingField, thingHistoryLabel, thingSentence, type ThingSentenceState, thingSentenceText } from "../../things/sentence";
import { generateWorldPlaceNames, WORLD_CULTURES } from "../../world/engine";
import { defineModule, freshSeed, mixFields, mixFromFields, plainItems, stopped, tryLand } from "../define";
import { NoteFolder } from "../folder";
import type { CoreEnv, ModuleId } from "../types";

/** The pack a run draws names from: the draw, its headings, and what went wrong. */
async function namedDraw(name: string, folder: NoteFolder) {
  const { draw, notices } = await folder.packDraw(name);
  return { draw, notices, headings: (await folder.namePacks()).find((p) => p.name === name)?.headings ?? [] };
}

/** The pack a run uses: the chosen one where the folder still has it, or the first, as the sentence shows, where none was chosen. */
async function chosenPack(pack: string | undefined, folder: NoteFolder): Promise<string | undefined> {
  const packs = await folder.namePacks();
  return pack ? packs.find((p) => p.name === pack)?.name : packs[0]?.name;
}

async function bynameDraw(state: BynameSentenceState, folder: NoteFolder): Promise<{ draw?: BynameOptions["draw"]; notices: string[]; packName?: string }> {
  if (state.source !== "pack") return { notices: [] };
  const name = state.pack ?? (await folder.namePacks())[0]?.name;
  if (!name) return { notices: ["No name packs found; placeholders used."] };
  const { draw, notices, headings } = await namedDraw(name, folder);
  if (!draw) return { notices, packName: name };
  return { draw: (role, sex, rng) => draw(bynameSectionRequest(state, headings, role, sex), "whole", rng), notices, packName: name };
}

async function thingDraw(state: ThingSentenceState, folder: NoteFolder): Promise<{ draw?: (rng: () => number) => string | null; notices: string[]; packName?: string }> {
  if (state.owner !== "pack") return { notices: [] };
  const name = await chosenPack(state.pack, folder);
  if (!name) return { notices: [state.pack ? `Owner pack “${state.pack}” wasn't found; placeholders used.` : "No name packs found; placeholders used."] };
  const { draw, notices, headings } = await namedDraw(name, folder);
  if (!draw) return { notices, packName: name };
  return { draw: (rng) => draw(ownerSectionRequest(state, headings), "whole", rng), notices, packName: name };
}

async function deityDraw(state: DeitySentenceState, folder: NoteFolder): Promise<{ draw?: (g: "m" | "f" | "n", rng: () => number) => string | null; notices: string[] }> {
  if (state.names !== "pack") return { notices: [] };
  const name = state.pack ?? (await folder.namePacks())[0]?.name;
  if (!name) return { notices: ["No name packs found; placeholders used."] };
  const { draw, notices, headings } = await namedDraw(name, folder);
  if (!draw) return { notices };
  return {
    draw: (g, rng) => draw(g === "n" ? (headings[0] ? { section: headings[0] } : {}) : bynameSectionRequest({ section: "gender" }, headings, "self", g === "m" ? "male" : "female"), "whole", rng),
    notices,
  };
}

async function peopleDraw(state: PeopleSentenceState, folder: NoteFolder): Promise<{ draw?: (rng: () => number) => string | null; notices: string[] }> {
  const name = await chosenPack(state.pack, folder);
  if (!name) return { notices: [state.pack ? `Pack “${state.pack}” wasn't found; using the typed names.` : "No name packs found; using the typed names."] };
  const { draw, notices, headings } = await namedDraw(name, folder);
  if (!draw) return { notices };
  return { draw: (rng) => draw(peopleSectionRequest(state, headings), "whole", rng), notices };
}

/** The names a people is made from: a pack's, the typed ones, new realms' or new places'. */
async function peopleSourceNames(state: PeopleSentenceState, seed: number, count: number, folder: NoteFolder): Promise<{ names: string[]; notices: string[] }> {
  const notices: string[] = [];
  let source = state.source;
  if (source === "pack") {
    const pack = await peopleDraw(state, folder);
    notices.push(...pack.notices);
    if (!pack.draw) source = "typed";
    else {
      const rng = mulberry32(seed);
      const seen = new Set<string>();
      const names: string[] = [];
      for (let i = 0; i < count * 20 && names.length < count; i++) {
        const name = pack.draw(rng)?.trim();
        if (!name || seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        names.push(name);
      }
      return { names, notices };
    }
  }
  if (source === "typed") return { names: parseTypedNames(state.names), notices };
  if (source === "realms") {
    // The steam age is modern; the genre follows the era.
    const era = ({ AN: "ancient", MD: "medieval", EM: "earlyModern", ST: "modern", MO: "modern", NF: "nearFuture", IS: "interstellar" } as const)[state.era];
    const batch = generateRealmNames({
      culture: state.culture,
      era,
      genre: state.era === "NF" || state.era === "IS" ? "scifi" : state.era === "ST" || state.era === "MO" ? "modern" : "fantasy",
      namedFor: "anything",
      tone: state.tone,
      output: "short",
      people: "invented",
      count,
      seed,
    });
    return { names: batch.names.map((n) => n.short), notices: [...notices, ...batch.notices] };
  }
  // New place names: the world engine where it has the culture, British place names otherwise. A placeholder name is skipped, so three times the count is made.
  const want = count * 3;
  const { faithfulness, strictness } = folder.settings;
  let texts: string[];
  if (WORLD_CULTURES.some((c) => c.id === state.culture)) texts = generateWorldPlaceNames({ culture: state.culture, count: want, seed, faithfulness, strictness }).names.map((n) => n.text);
  else {
    const made = tryLand(() => generatePlaceNames({ recipe: britishPlaceNamesRecipe(undefined), slots: {}, count: want, seed, faithfulness, strictness }));
    texts = "stopped" in made ? [] : made.value.names.map((n) => n.text);
  }
  return { names: texts.filter((t) => !t.includes("[")).slice(0, count), notices };
}

export const peopleNames = (env: CoreEnv) => defineModule<PeopleSentenceState>(env, {
  id: "peoplesTongues",
  defaultState: () => ({ ...DEFAULT_PEOPLE_STATE }),
  sentence: (state, ctx) => peopleSentence(state, ctx.packs),
  choose: (state, field, id, ctx) => choosePeoples(state, field as PeopleField, id, ctx.packs),
  sentenceText: (state, ctx) => peopleSentenceText(peopleSentence(state, ctx.packs)),
  input: {
    label: "Names to work from",
    placeholder: "One name per line, or separated by commas.",
    multiline: true,
    shown: (state) => state.source === "typed",
    get: (state) => state.names,
    set: (state, names) => ({ ...state, names }),
  },
  async run(state, request, folder) {
    const seed = request.seed ?? freshSeed();
    const { names, notices } = await peopleSourceNames(state, seed, request.count, folder);
    if (names.length === 0) return stopped(...notices, state.source === "typed" || state.source === "pack" ? "Type one or more names." : "No names could be generated.");
    const guards = await folder.settlementGuards(PEOPLES_DATA.safeguards);
    const result = generatePeopleRows({ names, culture: state.culture, era: state.era, tone: state.tone, giving: state.giving, detail: state.detail, seed, safeguards: guards.safeguards });
    return { seed: result.seed, items: plainItems(result.rows), history: peopleHistory(state), notices: [...notices, ...result.notices, ...guards.notices] };
  },
  preset: {
    suggestedName: (state) => `${PEOPLE_CULTURES.find((c) => c.key === state.culture)?.label ?? "General"} · Peoples`,
    fields: (state, ctx) => ({
      culture: state.culture,
      peopleSource: state.source,
      pack: state.source === "pack" ? state.pack ?? ctx.packs[0]?.name : undefined,
      section: state.source === "pack" ? state.section ?? "" : "",
      names: parseTypedNames(state.names),
      era: state.era,
      giving: state.giving,
      tone: state.tone,
      detail: state.detail,
    }),
    read: ({ peoples: p }) => p && normalisePeoples({ culture: p.culture, source: p.peopleSource, pack: p.pack, section: p.section || undefined, era: p.era, giving: p.giving, tone: p.tone, detail: p.detail, names: p.names.join("\n") }),
    owns: (parsed) => !!parsed.peoples,
    packName: (parsed) => parsed.peoples?.packName,
  },
});

export const bynameNames = (env: CoreEnv, module: BynameModule) => defineModule<BynameSentenceState>(env, {
  id: module,
  defaultState: () => ({ ...DEFAULT_BYNAME_STATE }),
  sentence: (state, ctx) => bynameSentence(state, module, ctx.packs),
  choose: (state, field, id) => chooseByname(state, field as BynameField, id, module),
  sentenceText: (state, ctx) => bynameSentenceText(bynameSentence(state, module, ctx.packs)),
  async run(state, request, folder) {
    const guards = await folder.bynameGuards();
    const pack = await bynameDraw(state, folder);
    const result = generateBynames({
      catalogue: await folder.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      genre: state.genre,
      fantastic: state.fantastic,
      tone: state.tone,
      language: effectiveLanguage(state, module),
      gender: state.gender,
      length: state.length,
      // A pack that can't be drawn runs with placeholders (§12).
      source: state.source === "pack" && !pack.draw ? "placeholder" : state.source,
      people: state.people === "invented" ? "placeholders" : state.people,
      draw: pack.draw,
      packName: pack.packName,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
    });
    return { seed: result.seed, items: plainItems(result.names), history: bynameHistoryLabel(module, state.genre, state.fantastic, state.culture, state.tone, effectiveLanguage(state, module)), notices: [...pack.notices, ...result.notices, ...guards.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = BYNAME_CULTURES_5C.find((c) => c.key === state.culture)?.label ?? "General";
      const kind = moduleKinds(module).find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS[module]].join(" · ");
    },
    fields: (state) => ({
      bynameModule: module,
      culture: state.culture,
      kind: state.kind ?? "any",
      genre: state.genre,
      fantastic: state.fantastic,
      tone: state.tone,
      language: effectiveLanguage(state, module),
      gender: state.gender,
      length: state.length,
      source: state.source,
      people: state.people === "invented" ? "placeholders" : state.people,
      ...(state.source === "pack" && state.pack ? { pack: state.pack } : {}),
      section: state.section ?? "gender",
    }),
    read: (parsed) => {
      const p = parsed.byname;
      if (!p) return undefined;
      return p.bynameModule === module ? bynamePresetState(p) : undefined;
    },
    owns: (parsed) => parsed.byname?.bynameModule === module,
    packName: (parsed) => parsed.byname?.packName,
  },
});

export const thingNames = (env: CoreEnv, module: ThingModule) => defineModule<ThingSentenceState>(env, {
  id: THINGS_DATA.modules.find((m) => m.key === module)!.section as ModuleId,
  defaultState: () => ({ ...DEFAULT_THING_STATE }),
  sentence: (state, ctx) => thingSentence(module, state, ctx.packs),
  choose: (state, field, id, ctx) => chooseThings(module, state, field as ThingField, id, ctx.packs),
  sentenceText: (state, ctx) => thingSentenceText(thingSentence(module, state, ctx.packs)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards(THINGS_DATA.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, thingWordBlocked);
    const pack = await thingDraw(state, folder);
    const result = generateThingNames({
      catalogue: await folder.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      tone: state.tone,
      people: state.people,
      // A pack that can't be drawn runs with owner anyone (§14).
      owner: state.owner === "pack" && !pack.draw ? "anyone" : state.owner,
      draw: pack.draw,
      packName: pack.packName,
      describe: state.describe,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: thingHistoryLabel(module, state), notices: [...pack.notices, ...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      return [findThingCulture(state.culture)?.label ?? "General", findThingKind(state.kind)?.menu ?? THINGS_DATA.modules.find((m) => m.key === module)!.label].join(" · ");
    },
    fields: (state, ctx) => ({
      thingModule: module,
      culture: state.culture,
      kind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      tone: state.tone,
      people: state.people,
      owner: state.owner === "pack" ? state.pack ?? ctx.packs[0]?.name ?? "anyone" : state.owner,
      ownerSection: state.owner === "pack" ? state.section ?? "" : "",
      describe: state.describe,
    }),
    read: (parsed) => {
      const p = parsed.thing;
      if (!p) return undefined;
      if (p.thingModule !== module) return undefined;
      const pack = p.owner !== "anyone" && p.owner !== "none";
      return normaliseThings(p.thingModule, {
        culture: p.culture,
        kind: p.kind === "any" ? undefined : p.kind,
        era: p.era,
        fantastic: p.fantastic,
        tone: p.tone,
        people: p.people,
        owner: pack ? "pack" : (p.owner as "anyone" | "none"),
        pack: pack ? p.owner : undefined,
        section: pack ? p.ownerSection || undefined : undefined,
        describe: p.describe,
      });
    },
    owns: (parsed) => !!parsed.thing,
    packName: (parsed) => parsed.thing?.packName,
  },
});


const deityFields = (state: DeitySentenceState): Record<string, unknown> => ({
  culture: state.culture,
  deityKind: state.kind ?? "any",
  domain: state.domain ?? "any",
  gender: state.gender,
  era: state.era,
  fantastic: state.fantastic,
  tone: state.tone,
  names: state.names,
  ...(state.names === "pack" && state.pack ? { pack: state.pack } : {}),
  series: state.series,
  ...(state.extras?.length ? { extras: state.extras } : {}),
});
export const deityNames = (env: CoreEnv) => defineModule<DeitySentenceState>(env, {
  id: "deityNames",
  defaultState: () => ({ ...DEFAULT_DEITY_STATE }),
  sentence: (state, ctx) => deitySentence(state, ctx.packs.map((p) => p.name)),
  choose: (state, field, id) => chooseDeity(state, field as DeityField, id),
  sentenceText: (state, ctx) => deitySentenceText(deitySentence(state, ctx.packs.map((p) => p.name))),
  async run(state, request, folder) {
    const s = effectiveDeityState(state);
    const guards = await folder.settlementGuards(DEITY_DATA.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, deityWordBlocked);
    const pack = await deityDraw(s, folder);
    const result = generateDeityNames({
      catalogue: await folder.readyCatalogue(),
      culture: s.culture,
      kind: s.kind,
      // Line-up brief §2.2: kind Any in the deities module means deities and pantheons.
      ...(s.kind ? {} : { kinds: DEITIES_MODULE_KINDS }),
      domain: s.domain,
      gender: s.gender,
      era: s.era,
      fantastic: s.fantastic,
      tone: s.tone,
      // A pack that can't be drawn runs with placeholders (BT §12).
      names: s.names === "pack" && !pack.draw ? "placeholder" : s.names,
      drawName: pack.draw,
      series: s.series,
      ...(dialsOf(s) ? { dials: dialsOf(s) } : {}),
      ...(s.extras?.length ? { extras: s.extras } : {}),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: deityHistoryLabel(state), notices: [...result.notices, ...pack.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = DEITY_CULTURES.find((c) => c.key === state.culture)?.label ?? "General";
      const kind = DEITY_KINDS.find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : "Deities"].join(" · ");
    },
    fields: deityFields,
    read: (parsed) => {
      const p = parsed.deity;
      if (!p) return undefined;
      if (deityPresetModule(p.deityKind) === "sacredPlaces") return undefined;
      const base: DeitySentenceState = {
        culture: p.culture,
        kind: p.deityKind === "any" ? undefined : p.deityKind,
        domain: p.domain === "any" ? undefined : p.domain,
        gender: p.gender,
        era: p.era,
        fantastic: p.fantastic,
        tone: p.tone,
        names: p.names,
        ...(p.pack ? { pack: p.pack } : {}),
        series: p.series,
      };
      return chooseDeity(base, "domain", base.domain);
    },
    owns: (parsed) => !!parsed.deity,
    packName: (parsed) => parsed.deity?.packName,
  },
});

/** Sacred places run on the deities engine, with a sentence of their own. */
export const sacredPlaces = (env: CoreEnv) => {
  const deities = deityNames(env);
  return defineModule<SacredPlaceSentenceState>(env, {
    id: "sacredPlaces",
    defaultState: () => ({ ...DEFAULT_SACRED_PLACE_STATE }),
    sentence: (state, ctx) => sacredPlaceSentence(state, ctx.catalogue),
    choose: (state, field, id) => chooseSacredPlace(state, field as SacredPlaceField, id),
    sentenceText: (state) => deitySentenceText(sacredPlaceSentence(state)),
    run: async (state, request) => ({ ...(await deities.runWith(sacredPlaceAsDeityState(state), request)), history: sacredPlaceHistoryLabel(state) }),
    preset: {
      suggestedName: (state) => `${DEITY_CULTURES.find((c) => c.key === state.culture)?.label ?? "General"} · Sacred places`,
      // Saved as the deities module's kind "place", any gender, titles and no series.
      fields: (state) => ({ ...deityFields(sacredPlaceAsDeityState(state)), ...mixFields(state) }),
      read: (parsed) => {
        const p = parsed.deity;
        if (!p || deityPresetModule(p.deityKind) !== "sacredPlaces") return undefined;
        const base: SacredPlaceSentenceState = { culture: p.culture, domain: p.domain === "any" ? undefined : p.domain, era: p.era, fantastic: p.fantastic, tone: p.tone, ...mixFromFields(p) };
        return chooseSacredPlace(base, "domain", base.domain);
      },
      owns: (parsed) => !!parsed.deity,
      packName: (parsed) => parsed.deity?.packName,
    },
  });
};
