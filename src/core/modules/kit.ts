// The settlement kit: one document, whose sections can be drawn again.

import { BUILDING_DATA } from "../../buildings/engine";
import { EVENT_DATA } from "../../events/engine";
import { INN_DATA } from "../../inns/engine";
import { dialsOf } from "../../mixSentence";
import { findRouteCulture, routeWordBlocked } from "../../routes/engine";
import { SECTION_LABELS } from "../../sections";
import { generateKit, type Kit, type KitSafeguards, type KitSectionKey, rerollKit } from "../../settlement/kit";
import { freeNotePath, kitMarkdown, kitNoteContent } from "../../settlement/kitFormat";
import { chooseKit, DEFAULT_KIT_STATE, type KitField, kitHistoryLabel, kitSentence, type KitSentenceState, kitSentenceText } from "../../settlement/kitSentence";
import { STREET_DATA } from "../../streets/engine";
import { defineModule, mixFields, mixFromFields, plainItems } from "../define";
import { NoteFolder } from "../folder";
import type { CoreEnv, GenerateRequest, GenerateResult } from "../types";

/** Every guard list and word pool a kit's parts use. */
export async function kitInputs(folder: NoteFolder) {
  const route = await folder.settlementGuards();
  const street = await folder.settlementGuards(STREET_DATA.safeguards);
  const inn = await folder.settlementGuards(INN_DATA.safeguards);
  const building = await folder.settlementGuards(BUILDING_DATA.safeguards);
  const monument = await folder.monumentGuards();
  const group = await folder.groupGuards();
  const byname = await folder.bynameGuards();
  const vessel = await folder.vesselGuards();
  const realm = await folder.realmGuards();
  const event = await folder.settlementGuards(EVENT_DATA.safeguards);
  const vocab = await folder.vocabulary(route.safeguards, routeWordBlocked);
  const safeguards: KitSafeguards = { route: route.safeguards, street: street.safeguards, inn: inn.safeguards, building: building.safeguards, monument: monument.safeguards, group: group.safeguards, byname: byname.safeguards, vessel: vessel.safeguards, realm: realm.safeguards, event: event.safeguards };
  return { safeguards, honourees: monument.honourees, vocab: vocab.vocab, notices: [...new Set([route, street, inn, building, monument, group, byname, vessel, realm, event].flatMap((x) => x.notices)), ...vocab.notices] };
}

const kitItems = (kit: Kit) => plainItems([...(kit.ruler ? [{ text: `Ruler: ${kit.ruler}` }] : []), ...kit.sections.flatMap((s) => s.entries.map((e) => ({ text: `${e.role ? `${e.role}: ` : ""}${e.text}` })))]);

const kitParts = (kit: Kit, pathExists: (path: string) => boolean = () => false) => ({
  kit,
  items: kitItems(kit),
  count: kit.sections.reduce((n, s) => n + s.entries.length, 0),
  document: { title: kit.context.town, suggestedPath: freeNotePath("", kit.context.town, pathExists), markdown: kitNoteContent(kit), block: kitMarkdown(kit) },
});

export const settlementKit = (env: CoreEnv) => defineModule<KitSentenceState>(env, {
  id: "settlementKit",
  kind: "document",
  defaultState: () => ({ ...DEFAULT_KIT_STATE }),
  sentence: (state, ctx) => kitSentence(state, ctx.catalogue),
  choose: (state, field, id) => chooseKit(state, field as KitField, id),
  sentenceText: (state) => kitSentenceText(kitSentence(state)),
  async run(state, request, folder) {
    const inputs = await kitInputs(folder);
    const kit = generateKit({ catalogue: await folder.readyCatalogue(), ...state, dials: dialsOf(state), seed: request.seed, safeguards: inputs.safeguards, honourees: inputs.honourees, vocab: inputs.vocab });
    return { seed: kit.options.seed, ...kitParts(kit, request.pathExists), after: ` · ${kit.context.town}`, history: kitHistoryLabel(kit.context.town, kit.options), notices: [...kit.notices, ...inputs.notices] };
  },
  preset: {
    suggestedName: (state) => `${findRouteCulture(state.culture)?.label ?? "General"} · ${SECTION_LABELS.settlementKit}`,
    fields: (state) => ({
      culture: state.culture,
      region: state.region ?? "all",
      era: state.era,
      fantastic: state.fantastic,
      size: state.size,
      position: state.position,
      tone: state.tone,
      contents: state.contents,
      detail: state.detail,
      people: state.people,
      ...mixFields(state),
    }),
    read: (parsed) => {
      const p = parsed.kit;
      if (!p) return undefined;
      const base: KitSentenceState = {
        culture: p.culture,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        size: p.size,
        position: p.position,
        tone: p.tone,
        contents: p.contents,
        detail: p.detail,
        people: p.people,
        ...mixFromFields(p),
      };
      return chooseKit(base, "culture", base.culture);
    },
    owns: (parsed) => !!parsed.kit,
    packName: (parsed) => parsed.kit?.packName,
  },
});

/** One section of a kit drawn again, the rest kept. */
export async function rerollSection(env: CoreEnv, kit: Kit, key: KitSectionKey, request: GenerateRequest): Promise<Pick<GenerateResult, "kit" | "document" | "items" | "count" | "notices">> {
  const inputs = await kitInputs(new NoteFolder(request.notes, env, request));
  const again = rerollKit(kit, key, { safeguards: inputs.safeguards, honourees: inputs.honourees, vocab: inputs.vocab });
  return { ...kitParts(again.kit, request.pathExists), notices: [again.note ?? "", ...again.kit.notices].filter((n) => n) };
}
