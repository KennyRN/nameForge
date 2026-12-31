// Route names and the urban modules whose sentence is their own: streets, inns, buildings and monuments.

import { BUILDING_DATA, BUILDING_KINDS, buildingWordBlocked, generateBuildingNames } from "../../buildings/engine";
import { type BuildingField, buildingHistoryLabel, buildingSentence, type BuildingSentenceState, buildingSentenceText, chooseBuilding, DEFAULT_BUILDING_STATE } from "../../buildings/sentence";
import { generateInnNames, INN_DATA, INN_KINDS, innWordBlocked } from "../../inns/engine";
import { chooseInn, DEFAULT_INN_STATE, type InnField, innFormFor, innHistoryLabel, innSentence, type InnSentenceState, innSentenceText } from "../../inns/sentence";
import { dialsOf } from "../../mixSentence";
import { generateMonumentNames, MONUMENT_KINDS, monumentWordBlocked } from "../../monuments/engine";
import { chooseMonument, DEFAULT_MONUMENT_STATE, type MonumentField, monumentHistoryLabel, monumentSentence, type MonumentSentenceState, monumentSentenceText } from "../../monuments/sentence";
import { findRouteCulture, findRouteKind, generateRouteNames } from "../../routes/engine";
import { chooseRoute, DEFAULT_ROUTE_STATE, type RouteField, routeHistoryLabel, routeSentence, type RouteSentenceState, routeSentenceText } from "../../routes/sentence";
import { SECTION_LABELS } from "../../sections";
import { generateStreetNames, STREET_DATA, STREET_KINDS, streetWordBlocked } from "../../streets/engine";
import { chooseStreet, DEFAULT_STREET_STATE, type StreetField, streetHistoryLabel, streetSentence, type StreetSentenceState, streetSentenceText } from "../../streets/sentence";
import { defineModule, mixFields, mixFromFields, plainItems } from "../define";
import type { CoreEnv } from "../types";

export const routeNames = (env: CoreEnv) => defineModule<RouteSentenceState>(env, {
  id: "routeNames",
  defaultState: () => ({ ...DEFAULT_ROUTE_STATE }),
  sentence: (state, ctx) => routeSentence(state, ctx.catalogue),
  choose: (state, field, id) => chooseRoute(state, field as RouteField, id),
  sentenceText: (state) => routeSentenceText(routeSentence(state)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards();
    const vocab = await folder.vocabulary(guards.safeguards);
    const result = generateRouteNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      scale: state.scale,
      ftl: state.ftl,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: routeHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      const kind = findRouteKind(state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS.routeNames].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      region: state.region ?? "all",
      routeKind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...mixFields(state),
      ...(state.scale && state.scale !== "any" ? { scale: state.scale } : {}),
      ...(state.ftl && state.ftl !== "any" ? { ftl: state.ftl } : {}),
    }),
    read: (parsed) => {
      const p = parsed.route;
      if (!p) return undefined;
      return chooseRoute({
        culture: p.culture,
        kind: p.routeKind === "any" ? undefined : p.routeKind,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...mixFromFields(p),
        scale: p.scale ?? "any",
        ftl: p.ftl ?? "any",
        }, "culture", p.culture);
    },
    owns: (parsed) => !!parsed.route,
    packName: (parsed) => parsed.route?.packName,
  },
});

export const streetNames = (env: CoreEnv) => defineModule<StreetSentenceState>(env, {
  id: "streetNames",
  defaultState: () => ({ ...DEFAULT_STREET_STATE }),
  sentence: (state, ctx) => streetSentence(state, ctx.catalogue),
  choose: (state, field, id) => chooseStreet(state, field as StreetField, id),
  sentenceText: (state) => streetSentenceText(streetSentence(state)),
  async run(state, request, folder) {
    const monumentGuards = await folder.monumentGuards();
    const guards = await folder.settlementGuards(STREET_DATA.safeguards);
    const routeGuards = await folder.settlementGuards();
    const vocab = await folder.vocabulary(guards.safeguards, streetWordBlocked);
    const result = generateStreetNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      function: state.function,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      size: state.size,
      dialect: state.dialect,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      routeSafeguards: routeGuards.safeguards,
      landmarkSafeguards: (await folder.settlementGuards(BUILDING_DATA.safeguards)).safeguards,
      monumentSafeguards: monumentGuards.safeguards,
      honourees: monumentGuards.honourees,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: streetHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      const kind = STREET_KINDS.find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS.streetNames].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      region: state.region ?? "all",
      streetKind: state.kind ?? "any",
      function: state.function ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      size: state.size,
      dialect: state.dialect,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...mixFields(state),
    }),
    read: (parsed) => {
      const p = parsed.street;
      if (!p) return undefined;
      const base: StreetSentenceState = {
        culture: p.culture,
        kind: p.streetKind === "any" ? undefined : p.streetKind,
        function: p.function === "any" ? undefined : p.function,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        size: p.size,
        dialect: p.dialect,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...mixFromFields(p),
      };
      return chooseStreet(base, "function", base.function);
    },
    owns: (parsed) => !!parsed.street,
    packName: (parsed) => parsed.street?.packName,
  },
});

export const innNames = (env: CoreEnv) => defineModule<InnSentenceState>(env, {
  id: "innNames",
  defaultState: () => ({ ...DEFAULT_INN_STATE }),
  sentence: (state, ctx) => innSentence(state, ctx.catalogue),
  choose: (state, field, id) => chooseInn(state, field as InnField, id),
  sentenceText: (state) => innSentenceText(innSentence(state)),
  async run(state, request, folder) {
    const monumentGuards = await folder.monumentGuards();
    const guards = await folder.settlementGuards(INN_DATA.safeguards);
    const routeGuards = await folder.settlementGuards();
    const vocab = await folder.vocabulary(guards.safeguards, innWordBlocked);
    const result = generateInnNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      setting: state.setting,
      form: innFormFor(state),
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      routeSafeguards: routeGuards.safeguards,
      landmarkSafeguards: (await folder.settlementGuards(BUILDING_DATA.safeguards)).safeguards,
      monumentSafeguards: monumentGuards.safeguards,
      honourees: monumentGuards.honourees,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: innHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      const kind = INN_KINDS.find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS.innNames].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      region: state.region ?? "all",
      innKind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      innSetting: state.setting,
      form: state.form,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...mixFields(state),
    }),
    read: (parsed) => {
      const p = parsed.inn;
      if (!p) return undefined;
      const base: InnSentenceState = {
        culture: p.culture,
        kind: p.innKind === "any" ? undefined : p.innKind,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        setting: p.innSetting,
        form: p.form,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...mixFromFields(p),
      };
      return chooseInn(base, "kind", base.kind);
    },
    owns: (parsed) => !!parsed.inn,
    packName: (parsed) => parsed.inn?.packName,
  },
});

export const buildingNames = (env: CoreEnv) => defineModule<BuildingSentenceState>(env, {
  id: "buildingNames",
  defaultState: () => ({ ...DEFAULT_BUILDING_STATE }),
  sentence: (state, ctx) => buildingSentence(state, ctx.catalogue),
  choose: (state, field, id) => chooseBuilding(state, field as BuildingField, id),
  sentenceText: (state) => buildingSentenceText(buildingSentence(state)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards(BUILDING_DATA.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, buildingWordBlocked);
    const result = generateBuildingNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      setting: state.setting,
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
    return { seed: result.seed, items: plainItems(result.names), history: buildingHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      const kind = BUILDING_KINDS.find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS.buildingNames].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      region: state.region ?? "all",
      buildingKind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      buildingSetting: state.setting,
      tone: state.tone,
      people: state.people,
      series: state.series,
      ...mixFields(state),
    }),
    read: (parsed) => {
      const p = parsed.building;
      if (!p) return undefined;
      const base: BuildingSentenceState = {
        culture: p.culture,
        kind: p.buildingKind === "any" ? undefined : p.buildingKind,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        setting: p.buildingSetting,
        tone: p.tone,
        people: p.people,
        series: p.series,
        ...mixFromFields(p),
      };
      return chooseBuilding(base, "kind", base.kind);
    },
    owns: (parsed) => !!parsed.building,
    packName: (parsed) => parsed.building?.packName,
  },
});

export const monumentNames = (env: CoreEnv) => defineModule<MonumentSentenceState>(env, {
  id: "monumentNames",
  defaultState: () => ({ ...DEFAULT_MONUMENT_STATE }),
  sentence: (state, ctx) => monumentSentence(state, ctx.catalogue),
  choose: (state, field, id) => chooseMonument(state, field as MonumentField, id),
  sentenceText: (state) => monumentSentenceText(monumentSentence(state)),
  async run(state, request, folder) {
    const guards = await folder.monumentGuards();
    const streetGuards = await folder.settlementGuards(STREET_DATA.safeguards);
    const innGuards = await folder.settlementGuards(INN_DATA.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, monumentWordBlocked);
    const result = generateMonumentNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      region: state.region,
      setting: state.setting,
      tone: state.tone,
      people: state.people,
      nearby: state.nearby,
      series: state.series,
      ...(dialsOf(state) ? { dials: dialsOf(state) } : {}),
      ...(state.extras?.length ? { extras: state.extras } : {}),
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      honourees: guards.honourees,
      streetSafeguards: streetGuards.safeguards,
      innSafeguards: innGuards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names.map((n) => ({ text: n.nearby.length > 0 ? `${n.text}: ${n.nearby.join(", ")}` : n.text }))), history: monumentHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      const kind = MONUMENT_KINDS.find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS.monumentNames].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      region: state.region ?? "all",
      monumentKind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      monumentSetting: state.setting,
      tone: state.tone,
      people: state.people,
      nearby: state.nearby,
      series: state.series,
      ...mixFields(state),
    }),
    read: (parsed) => {
      const p = parsed.monument;
      if (!p) return undefined;
      const base: MonumentSentenceState = {
        culture: p.culture,
        kind: p.monumentKind === "any" ? undefined : p.monumentKind,
        era: p.era,
        fantastic: p.fantastic,
        region: p.region === "all" ? undefined : p.region,
        setting: p.monumentSetting,
        tone: p.tone,
        people: p.people,
        nearby: p.nearby,
        series: p.series,
        ...mixFromFields(p),
      };
      return chooseMonument(base, "kind", base.kind);
    },
    owns: (parsed) => !!parsed.monument,
    packName: (parsed) => parsed.monument?.packName,
  },
});
