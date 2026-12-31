// The waters and the wild lands modules, the focused place modules among them.

import { dialsOf } from "../../mixSentence";
import { findRouteCulture } from "../../routes/engine";
import { SECTION_LABELS } from "../../sections";
import { generateWatersNames, WATERS_DATA, type WatersModule, watersWordBlocked } from "../../waters/engine";
import { chooseWaters, defaultWatersState, type WatersField, watersHistoryLabel, watersSentence, type WatersSentenceState, watersSentenceText } from "../../waters/sentence";
import { generateWildsNames, wildsDataOf, type WildsLikeModule, wildsWordBlocked } from "../../wilds/engine";
import { chooseWilds, defaultWildsState, type WildsField, wildsHistoryLabel, wildsSentence, type WildsSentenceState, wildsSentenceText } from "../../wilds/sentence";
import { defineModule, mixFields, mixFromFields, plainItems } from "../define";
import type { CoreEnv } from "../types";

export const watersNames = (env: CoreEnv, module: WatersModule) => defineModule<WatersSentenceState>(env, {
  id: module,
  defaultState: () => (defaultWatersState(module)),
  sentence: (state, ctx) => watersSentence(state, module, ctx.catalogue),
  choose: (state, field, id) => chooseWaters(state, field as WatersField, id, module),
  sentenceText: (state, ctx) => watersSentenceText(watersSentence(state, module, ctx.catalogue)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards({ block: module === "hyperspaceCharts" ? WATERS_DATA.safeguards.hyper : WATERS_DATA.safeguards.earthly, flag: [], flagListBlocks: false });
    const vocab = await folder.vocabulary(guards.safeguards, watersWordBlocked);
    const result = generateWatersNames({
      catalogue: await folder.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      ...(state.kindClass ? { kindClass: state.kindClass } : {}),
      era: state.era,
      where: state.where,
      fantastic: state.fantastic,
      region: state.region,
      biome: state.biome,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      scale: state.scale,
      medium: state.medium,
      register: state.register,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: watersHistoryLabel(module, state, SECTION_LABELS[module], await folder.catalogue()), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      return [culture, SECTION_LABELS[module]].join(" · ");
    },
    fields: (state) => ({
      watersModule: module,
      culture: state.culture,
      waterKind: state.kind ?? "any",
      ...(state.kindClass ? { waterClass: state.kindClass } : {}),
      era: state.era,
      where: state.where,
      fantastic: state.fantastic,
      region: state.region ?? "all",
      biome: state.biome ?? "any",
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...mixFields(state),
      scale: state.scale ?? "any",
      medium: state.medium,
      register: state.register,
    }),
    read: (parsed) => {
      const p = parsed.waters;
      if (!p) return undefined;
      if (p.watersModule !== module) return undefined;
      return chooseWaters({
        culture: p.culture,
        kind: p.waterKind === "any" ? undefined : p.waterKind,
        ...(p.waterClass ? { kindClass: p.waterClass } : {}),
        // Hyperspace has no era link, so its presets run with the module's own, which its people are drawn from.
        era: module === "hyperspaceCharts" ? defaultWatersState(module).era : p.era,
        where: p.where,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        biome: p.biome === "any" ? undefined : p.biome,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...mixFromFields(p),
        scale: p.scale,
        medium: p.medium,
        register: p.register,
        }, "culture", p.culture, module);
    },
    owns: (parsed) => parsed.waters?.watersModule === module,
    packName: (parsed) => parsed.waters?.packName,
  },
});

export const wildsNames = (env: CoreEnv, module: WildsLikeModule) => defineModule<WildsSentenceState>(env, {
  id: module,
  defaultState: () => (defaultWildsState(module)),
  sentence: (state, ctx) => wildsSentence(state, module, ctx.catalogue),
  choose: (state, field, id, ctx) => chooseWilds(state, field as WildsField, id, module, ctx.catalogue),
  sentenceText: (state, ctx) => wildsSentenceText(wildsSentence(state, module, ctx.catalogue)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards({ block: wildsDataOf(module).safeguards[module], flag: [], flagListBlocks: false });
    const vocab = await folder.vocabulary(guards.safeguards, wildsWordBlocked);
    const result = generateWildsNames({
      catalogue: await folder.readyCatalogue(),
      module,
      culture: state.culture,
      kind: state.kind,
      ...(state.kindClass ? { kindClass: state.kindClass } : {}),
      era: state.era,
      where: state.where,
      ...(state.scale && state.scale !== "any" ? { scale: state.scale } : {}),
      fantastic: state.fantastic,
      region: state.region,
      biome: state.biome,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: wildsHistoryLabel(module, state, SECTION_LABELS[module], await folder.catalogue()), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      return [culture, SECTION_LABELS[module]].join(" · ");
    },
    fields: (state) => ({
      wildsModule: module,
      culture: state.culture,
      wildsKind: state.kind ?? "any",
      ...(state.kindClass ? { wildsClass: state.kindClass } : {}),
      era: state.era,
      where: state.where,
      ...(state.scale && state.scale !== "any" ? { wildsScale: state.scale } : {}),
      fantastic: state.fantastic,
      region: state.region ?? "all",
      biome: state.biome ?? "any",
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...mixFields(state),
    }),
    read: (parsed) => {
      const p = parsed.wilds;
      if (!p) return undefined;
      if (p.wildsModule !== module) return undefined;
      return chooseWilds({
        culture: p.culture,
        kind: p.wildsKind === "any" ? undefined : p.wildsKind,
        ...(p.wildsClass ? { kindClass: p.wildsClass } : {}),
        era: p.era,
        where: p.where,
        ...(p.wildsScale ? { scale: p.wildsScale } : {}),
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        biome: p.biome === "any" ? undefined : p.biome,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...mixFromFields(p),
        }, "culture", p.culture, module);
    },
    owns: (parsed) => parsed.wilds?.wildsModule === module,
    packName: (parsed) => parsed.wilds?.packName,
  },
});
