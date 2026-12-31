// The group names, realms and polities, and the vehicles.

import { generateGroupNames, type GroupFamily, groupHistoryLabel, groupSetting, settingPhrase } from "../../groups/engine";
import { chooseGroup, DEFAULT_GROUP_STATE, effectiveCommodity, effectiveFront, effectiveScale, type GroupField, groupPresetState, groupSentence, type GroupSentenceState, groupSentenceText } from "../../groups/sentence";
import { PEOPLES_DATA, realmRowsWithPeoples } from "../../peoples/engine";
import { generateRealmNames, REALM_CHARACTERS, REALM_CULTURES, REALM_DATA, realmHistoryLabel } from "../../realms/engine";
import { chooseRealm, DEFAULT_REALM_STATE, type RealmField, realmSentence, type RealmSentenceState, realmSentenceText } from "../../realms/sentence";
import { SECTION_LABELS } from "../../sections";
import { findTradition, TRIBAL_TRADITIONS } from "../../tribes/engine";
import { generateVesselNames, moduleFunctions, VESSEL_CULTURES, type VesselModule } from "../../vessels/engine";
import { chooseVessel, defaultVesselState, type VesselField, vesselHistory, vesselSentence, type VesselSentenceState, vesselSentenceText } from "../../vessels/sentence";
import { defineModule, landLimits, plainItems } from "../define";
import { homelandInPreset } from "../land";
import type { CoreEnv, ModuleId } from "../types";

export const vesselNames = (env: CoreEnv, module: VesselModule) => defineModule<VesselSentenceState>(env, {
  id: module,
  defaultState: () => (defaultVesselState(module)),
  sentence: (state, ctx) => vesselSentence(state, module),
  choose: (state, field, id) => chooseVessel(state, field as VesselField, id, module),
  sentenceText: (state) => vesselSentenceText(vesselSentence(state, module)),
  async run(state, request, folder) {
    const guards = await folder.vesselGuards(module);
    const result = generateVesselNames({
      catalogue: await folder.readyCatalogue(),
      module,
      culture: state.culture,
      naming: state.naming,
      function: state.function,
      technology: state.technology,
      genre: state.genre,
      fantastic: state.fantastic,
      style: state.style,
      tone: state.tone,
      prefixes: state.prefixes,
      people: state.people,
      series: state.series && (!!state.function || state.naming === "types"),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
    });
    return { seed: result.seed, items: plainItems(result.names), history: vesselHistory(module, state, SECTION_LABELS[module]), notices: [...result.notices, ...guards.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = VESSEL_CULTURES.find((c) => c.key === state.culture)?.label ?? "General";
      const fn = moduleFunctions(module).find((f) => f.key === state.function);
      return [culture, fn ? fn.menu : SECTION_LABELS[module]].join(" · ");
    },
    fields: (state) => ({
      vesselModule: module,
      culture: state.culture,
      function: state.function ?? "any",
      technology: state.technology,
      genre: state.genre,
      fantastic: state.fantastic,
      style: state.style,
      tone: state.tone,
      prefixes: state.prefixes,
      people: state.people,
      series: state.series && (!!state.function || state.naming === "types"),
      ...(state.naming ? { naming: state.naming } : {}),
    }),
    read: (parsed) => {
      const p = parsed.vessel;
      if (!p) return undefined;
      if (p.vesselModule !== module) return undefined;
      return {
        culture: p.culture,
        function: p.function === "any" ? undefined : p.function,
        technology: p.technology,
        genre: p.genre,
        fantastic: p.fantastic,
        style: p.style,
        tone: p.tone,
        prefixes: p.prefixes,
        people: p.people,
        series: p.series,
        ...(p.naming ? { naming: p.naming } : {}),
      };
    },
    owns: (parsed) => parsed.vessel?.vesselModule === module,
    packName: (parsed) => parsed.vessel?.packName,
  },
});

export const groupNames = (env: CoreEnv, family: GroupFamily) => defineModule<GroupSentenceState>(env, {
  id: family.section as ModuleId,
  defaultState: () => ({ ...DEFAULT_GROUP_STATE }),
  sentence: (state, ctx) => groupSentence(state, family),
  choose: (state, field, id) => chooseGroup(state, field as GroupField, id, family),
  sentenceText: (state) => groupSentenceText(groupSentence(state, family)),
  async run(state, request, folder) {
    const guards = await folder.groupGuards();
    const result = generateGroupNames({
      catalogue: await folder.readyCatalogue(),
      family: family.key,
      tradition: state.tradition,
      culture: state.culture,
      type: state.type,
      genre: state.genre,
      fantastic: state.fantastic,
      form: state.form,
      front: effectiveFront(state, family),
      people: state.people,
      // Tone brief §4: series needs a type; the sentence hides it otherwise.
      tone: state.tone,
      series: !!state.type && state.series,
      commodity: effectiveCommodity(state, family),
      scale: effectiveScale(state),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
    });
    return { seed: result.seed, items: plainItems(result.names), history: groupHistoryLabel(family, state.genre, state.fantastic, state.tradition, state.tone, !!state.type && state.series, effectiveScale(state)), notices: [...result.notices, ...guards.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const tradition = findTradition(state.tradition) ?? TRIBAL_TRADITIONS[0];
      const type = family.types.find((t) => t.key === state.type);
      return [tradition.label, type ? type.menu : family.label, settingPhrase(groupSetting(state.genre, state.fantastic), state.fantastic)].join(" · ");
    },
    fields: (state) => ({
      family: family.key,
      tradition: state.tradition,
      groupType: state.type ?? "any",
      genre: state.genre,
      fantastic: state.fantastic,
      form: state.form,
      front: effectiveFront(state, family),
      people: state.people,
      tone: state.tone,
      series: !!state.type && state.series,
      ...(family.key === "trade" ? { commodity: effectiveCommodity(state, family) } : {}),
      ...(effectiveScale(state) !== "any" ? { scale: effectiveScale(state) } : {}),
    }),
    read: (parsed) => {
      const p = parsed.group;
      if (!p) return undefined;
      return p.family === family.key ? groupPresetState(p) : undefined;
    },
    owns: (parsed) => parsed.group?.family === family.key,
    packName: (parsed) => parsed.group?.packName,
  },
});

export const realmNames = (env: CoreEnv) => defineModule<RealmSentenceState>(env, {
  id: "realms",
  defaultState: () => ({ ...DEFAULT_REALM_STATE }),
  sentence: (state, ctx) => realmSentence(state, landLimits(ctx.catalogue)),
  choose: (state, field, id, ctx) => chooseRealm(state, field as RealmField, id, (x) => ctx.catalogue.find(x)),
  sentenceText: (state, ctx) => realmSentenceText(realmSentence(state, landLimits(ctx.catalogue))),
  async run(state, request, folder) {
    const guards = await folder.realmGuards();
    const catalogue = await folder.readyCatalogue();
    const biome = state.biome ? catalogue.find(state.biome) : undefined;
    const result = generateRealmNames({
      catalogue,
      culture: state.culture,
      character: state.character,
      era: state.era,
      genre: state.genre,
      fantastic: state.fantastic,
      namedFor: state.namedFor,
      ...(biome?.custom ? { biomeData: biome } : { biome: biome?.id }),
      terrain: state.terrain,
      tone: state.tone,
      length: state.length,
      output: state.output,
      people: state.people,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
    });
    // Each realm's people and adjective, drawn on the second stream.
    const texts = state.peoples
      ? realmRowsWithPeoples(result.names, result.seed, {
      culture: state.culture,
      era: REALM_DATA.eras.find((e) => e.key === state.era)?.code,
      tone: state.tone,
      safeguards: (await folder.settlementGuards(PEOPLES_DATA.safeguards)).safeguards,
    })
      : result.names.map((n) => n.text);
    const character = REALM_CHARACTERS.find((c) => c.key === state.character)?.key;
    const after = state.peoples ? " · with peoples" : "";
    return { seed: result.seed, items: result.names.map((n, i) => ({ text: texts[i], hasPlaceholder: n.text.includes("["), etymology: "" })), history: realmHistoryLabel(state.genre, state.fantastic, state.culture, state.era, character, state.tone) + after, after, notices: [...result.notices, ...guards.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = REALM_CULTURES.find((c) => c.key === state.culture)?.label ?? "General";
      const kind = REALM_CHARACTERS.find((c) => c.key === state.character);
      return [culture, kind ? kind.menu : SECTION_LABELS.realms].join(" · ");
    },
    fields: (state, ctx) => ({
      culture: state.culture,
      character: state.character ?? "any",
      era: state.era,
      genre: state.genre,
      fantastic: state.fantastic,
      namedFor: state.namedFor,
      biome: homelandInPreset(state.biome, ctx),
      terrain: state.terrain,
      tone: state.tone,
      length: state.length,
      output: state.output,
      people: state.people,
      peoples: !!state.peoples,
    }),
    read: async (parsed, ctx, path) => {
      const p = parsed.realm;
      if (!p) return undefined;
      return {
        culture: p.culture,
        character: p.character === "any" ? undefined : p.character,
        era: p.era,
        genre: p.genre,
        fantastic: p.fantastic,
        namedFor: p.namedFor,
        biome: await ctx.folder.linkedBiome(p.biome === "homeland" ? undefined : p.biome, path),
        terrain: p.terrain,
        tone: p.tone,
        length: p.length,
        output: p.output,
        people: p.people,
        ...(p.peoples ? { peoples: true } : {}),
      };
    },
    owns: (parsed) => !!parsed.realm,
    packName: (parsed) => parsed.realm?.packName,
  },
});
