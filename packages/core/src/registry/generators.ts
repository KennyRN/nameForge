// Every module's definition, and running a preset note through the module that owns it (brief §5, §8.2, §10).
// The deities and realms engines register helpers with other engines as they load, so everything here loads together and a module never depends on what was used before it.

import "../deities/engine";
import "../realms/engine";
import { GROUP_DATA } from "../groups/engine";
import { parseModulePreset } from "../presets";
import { SECTION_LABELS, WATERS_SECTIONS, WILDS_LIKE_SECTIONS, VESSEL_SECTIONS, BYNAME_SECTIONS } from "../sections";
import { THINGS_DATA } from "../things/engine";
import type { BynameModule } from "../bynames/engine";
import type { VesselModule } from "../vessels/engine";
import type { WatersModule } from "../waters/engine";
import type { WildsLikeModule } from "../wilds/engine";
import type { CoreModule } from "./define";
import { blankContext, prepareContext } from "./define";
import { groupNames, realmNames, vesselNames } from "./modules/groups";
import { type ContentsTools, contentsTools, type PlaceState, placeContents } from "./modules/contents";
import { rerollSection, settlementKit } from "./modules/kit";
import { watersNames, wildsNames } from "./modules/lands";
import { packNames } from "./modules/packs";
import { incomerPlaceNames, nativePlaceNames, riverNames } from "./modules/places";
import { openSettlementRecipe, settlementNames, type SettlementState } from "./modules/settlement";
import { nameAgeing, nameTakeover } from "./modules/tools";
import { isRecipeContent, parseRecipeContent } from "./recipeRunner";
import { bynameNames, deityNames, peopleNames, sacredPlaces, thingNames } from "./modules/people";
import { eventNames, moneyNames, timeNames } from "./modules/times";
import { buildingNames, innNames, monumentNames, routeNames, streetNames } from "./modules/towns";
import { tribalNames } from "./modules/tribes";
import { classifyNote, type NoteKind } from "./classify";
import type { Kit, KitSectionKey } from "../settlement/kit";
import type { CoreEnv, GenerateRequest, GenerateResult, ModuleContext, ModuleDefinition, ModuleId, NoteRef, NotesSource, ParsedPreset } from "./types";

export interface Generators {
  /** A module's definition; throws for a module that has none. */
  module(id: ModuleId): ModuleDefinition;
  ids(): ModuleId[];
  /** A context with nothing read yet, for a host that draws a sentence before `prepare` has answered. */
  blankContext(): ModuleContext;
  /** Reads a module preset, or a settlement names recipe. `current` gives a module's choices so far, which the preset's are laid over. */
  parsePreset(note: NoteRef, notes: NotesSource, current?: (id: ModuleId) => unknown): Promise<ParsedPreset>;
  /** What a note is, for a host that lists or sorts them; undefined where it isn't one of nameForge's. */
  classifyNote(text: string, basename: string): NoteKind | undefined;
  /** Runs a module preset note as its module runs. */
  runPreset(note: NoteRef, request: GenerateRequest): Promise<GenerateResult>;
  /** Draws one section of a kit again. */
  rerollKit(kit: Kit, section: KitSectionKey, request: GenerateRequest): ReturnType<typeof rerollSection>;
  /** What can be done to a place with its contents once it is on show. */
  contents: ContentsTools;
}

export { type NoteKind } from "./classify";

const erase = <S>(m: CoreModule<S>): CoreModule => m as unknown as CoreModule;

export function createGenerators(env: CoreEnv): Generators {
  const all: CoreModule[] = [
    erase(packNames(env, (note, request) => runPreset(note, request))),
    erase(settlementNames(env)),
    erase(nameAgeing(env)),
    erase(nameTakeover(env)),
    erase(nativePlaceNames(env)),
    erase(incomerPlaceNames(env, "2")),
    erase(incomerPlaceNames(env, "2a")),
    erase(riverNames(env)),
    erase(routeNames(env)),
    erase(sacredPlaces(env)),
    erase(streetNames(env)),
    erase(innNames(env)),
    erase(buildingNames(env)),
    erase(monumentNames(env)),
    erase(settlementKit(env)),
    erase(placeContents(env)),
    ...WATERS_SECTIONS.map((s) => erase(watersNames(env, s as WatersModule))),
    ...WILDS_LIKE_SECTIONS.map((s) => erase(wildsNames(env, s as WildsLikeModule))),
    ...GROUP_DATA.families.map((f) => erase(groupNames(env, f))),
    erase(realmNames(env)),
    erase(peopleNames(env)),
    erase(tribalNames(env)),
    erase(deityNames(env)),
    ...BYNAME_SECTIONS.map((s) => erase(bynameNames(env, s as BynameModule))),
    ...VESSEL_SECTIONS.map((s) => erase(vesselNames(env, s as VesselModule))),
    ...THINGS_DATA.modules.map((m) => erase(thingNames(env, m.key))),
    erase(eventNames(env)),
    erase(moneyNames(env)),
    erase(timeNames(env, "calendar")),
    erase(timeNames(env, "sky")),
  ];
  const byId = new Map(all.map((m) => [m.id, m]));

  const readPreset = async (note: NoteRef, notes: NotesSource, current?: (id: ModuleId) => unknown) => {
    const parsed = parseModulePreset(await note.read(), note.basename);
    const ctx = await prepareContext(notes, env);
    for (const module of all) {
      const found = await module.readPreset?.(parsed, ctx, note.path, current?.(module.id));
      if (found) return { module, ...found, problems: parsed.problems };
    }
    return { problems: parsed.problems };
  };

  const runPreset = async (note: NoteRef, request: GenerateRequest): Promise<GenerateResult> => {
    const found = await readPreset(note, request.notes);
    if (!("module" in found) || !found.module) return { seed: 0, items: [], notices: found.problems, history: "", count: 0, stopped: true };
    return found.module.runWith(found.state, request, { label: `${SECTION_LABELS[found.module.id]} · ${found.name}`, problems: found.problems });
  };

  return {
    module(id) {
      const found = byId.get(id);
      if (!found) throw new Error(`nameforge-core: no module “${id}”.`);
      return found;
    },
    ids: () => all.map((m) => m.id),
    blankContext: () => blankContext(env),
    classifyNote: (text, basename) => classifyNote(text, basename, env),
    async parsePreset(note, notes, current) {
      const text = await note.read();
      if (isRecipeContent(text)) {
        const ctx = await prepareContext(notes, env);
        const { recipe, problems } = parseRecipeContent(text, ctx.catalogue, env.yaml);
        if (!recipe.shape?.settlement) return { problems };
        const id = "settlementNames";
        const { state, notice } = await openSettlementRecipe(recipe, note.path, ctx, (current?.(id) ?? byId.get(id)!.defaultState()) as SettlementState);
        return { module: id, name: note.basename, state, problems, ...(notice ? { openNotice: notice } : {}) };
      }
      const found = await readPreset(note, notes, current);
      return { problems: found.problems, ...("module" in found && found.module ? { module: found.module.id, name: found.name, state: found.state, ...(found.module.id === "placeContents" && (found.state as PlaceState).current ? { contents: (found.state as PlaceState).current } : {}) } : {}) };
    },
    runPreset,
    rerollKit: (kit, section, request) => rerollSection(env, kit, section, request),
    contents: contentsTools(env),
  };
}
