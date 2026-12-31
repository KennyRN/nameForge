// Events and eras, money and coins, calendars and festivals, and sky lore.

import { EVENT_DATA, EVENT_KINDS, eventWordBlocked, generateEventNames } from "../../events/engine";
import { chooseEvent, DEFAULT_EVENT_STATE, type EventField, eventHistoryLabel, eventSentence, type EventSentenceState, eventSentenceText } from "../../events/sentence";
import { findMoneyCulture, findMoneyKind, generateMoneyNames, MONEY_DATA, moneyWordBlocked } from "../../money/engine";
import { chooseMoney, DEFAULT_MONEY_STATE, type MoneyField, moneyHistoryLabel, moneySentence, type MoneySentenceState, moneySentenceText, normaliseMoney } from "../../money/sentence";
import { findRouteCulture } from "../../routes/engine";
import { SECTION_LABELS } from "../../sections";
import { chooseTime, DEFAULT_CALENDAR_STATE, DEFAULT_SKY_STATE, normaliseTime, timeBiomeResetNotice, type TimeField, timeHistoryLabel, timeSentence, type TimeSentenceState, timeSentenceText } from "../../timesky/calendarSentence";
import { findTimeCulture, findTimeKind, generateTimeSkyNames, TIME_SKY, timeWordBlocked } from "../../timesky/engine";
import { defineModule, landLimits, plainItems } from "../define";
import { homelandInPreset } from "../land";
import type { CoreEnv } from "../types";

export const eventNames = (env: CoreEnv) => defineModule<EventSentenceState>(env, {
  id: "eventNames",
  defaultState: () => ({ ...DEFAULT_EVENT_STATE }),
  sentence: (state, ctx) => eventSentence(state),
  choose: (state, field, id) => chooseEvent(state, field as EventField, id),
  sentenceText: (state) => eventSentenceText(eventSentence(state)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards(EVENT_DATA.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, eventWordBlocked);
    const result = generateEventNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      scale: state.scale,
      tone: state.tone,
      people: state.people,
      series: state.series,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: eventHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findRouteCulture(state.culture)?.label ?? "General";
      const kind = EVENT_KINDS.find((k) => k.key === state.kind);
      return [culture, kind ? kind.menu : SECTION_LABELS.eventNames].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      eventKind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      scale: state.scale,
      tone: state.tone,
      people: state.people,
      series: state.series,
    }),
    read: (parsed) => {
      const p = parsed.event;
      if (!p) return undefined;
      const base: EventSentenceState = {
        culture: p.culture,
        kind: p.eventKind === "any" ? undefined : p.eventKind,
        era: p.era,
        fantastic: p.fantastic,
        scale: p.scale,
        tone: p.tone,
        people: p.people,
        series: p.series,
      };
      return chooseEvent(base, "kind", base.kind);
    },
    owns: (parsed) => !!parsed.event,
    packName: (parsed) => parsed.event?.packName,
  },
});

export const moneyNames = (env: CoreEnv) => defineModule<MoneySentenceState>(env, {
  id: "moneyNames",
  defaultState: () => ({ ...DEFAULT_MONEY_STATE }),
  sentence: (state, ctx) => moneySentence(state),
  choose: (state, field, id) => chooseMoney(state, field as MoneyField, id),
  sentenceText: (state) => moneySentenceText(moneySentence(state)),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards(MONEY_DATA.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, moneyWordBlocked);
    const result = generateMoneyNames({
      catalogue: await folder.readyCatalogue(),
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      value: state.value,
      words: state.words,
      tone: state.tone,
      people: state.people,
      series: state.series,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: plainItems(result.names), history: moneyHistoryLabel(state), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      const culture = findMoneyCulture(state.culture)?.label ?? "General";
      const kind = findMoneyKind(state.kind);
      return [culture, kind ? kind.menu : "Money"].join(" · ");
    },
    fields: (state) => ({
      culture: state.culture,
      moneyKind: state.kind ?? "any",
      era: state.era,
      fantastic: state.fantastic,
      value: state.value,
      words: state.words,
      tone: state.tone,
      people: state.people,
      series: state.series,
    }),
    read: (parsed) => {
      const p = parsed.money;
      if (!p) return undefined;
      return normaliseMoney({
        culture: p.culture,
        kind: p.moneyKind === "any" ? undefined : p.moneyKind,
        era: p.era,
        fantastic: p.fantastic,
        value: p.value,
        words: p.words,
        tone: p.tone,
        people: p.people,
        series: p.series,
      });
    },
    owns: (parsed) => !!parsed.money,
    packName: (parsed) => parsed.money?.packName,
  },
});

export const timeNames = (env: CoreEnv, module: "calendar" | "sky") => defineModule<TimeSentenceState>(env, {
  id: module === "sky" ? "skyNames" : "calendarNames",
  defaultState: () => ({ ...(module === "sky" ? DEFAULT_SKY_STATE : DEFAULT_CALENDAR_STATE) }),
  sentence: (state, ctx) => timeSentence(module, state, landLimits(ctx.catalogue)),
  choose: (state, field, id, ctx) => chooseTime(module, state, field as TimeField, id, landLimits(ctx.catalogue)),
  choiceNotice: (before, after) => timeBiomeResetNotice(before, after) || undefined,
  sentenceText: (state, ctx) => timeSentenceText(timeSentence(module, state, landLimits(ctx.catalogue))),
  async run(state, request, folder) {
    const guards = await folder.settlementGuards(TIME_SKY.safeguards);
    const vocab = await folder.vocabulary(guards.safeguards, timeWordBlocked);
    const catalogue = await folder.readyCatalogue();
    const biome = state.biome ? catalogue.find(state.biome) : undefined;
    const result = generateTimeSkyNames({
      catalogue,
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      biome,
      start: state.start,
      words: state.words,
      tone: state.tone,
      people: state.people,
      series: state.series,
      count: request.count,
      seed: request.seed,
      safeguards: guards.safeguards,
      vocab: vocab.vocab,
    });
    return { seed: result.seed, items: result.names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "", ...(n.tag ? { tag: n.tag } : {}) })), history: timeHistoryLabel(module, state, landLimits(await folder.catalogue())), notices: [...result.notices, ...guards.notices, ...vocab.notices] };
  },
  preset: {
    suggestedName: (state) => {
      return [findTimeCulture(state.culture)?.label ?? "General", findTimeKind(state.kind)?.menu ?? state.kind].join(" · ");
    },
    fields: (state, ctx) => ({
      timeModule: module,
      culture: state.culture,
      kind: state.kind,
      era: state.era,
      fantastic: state.fantastic,
      biome: homelandInPreset(state.biome, ctx),
      start: state.start,
      words: state.words,
      tone: state.tone,
      people: state.people,
      series: state.series,
    }),
    read: async (parsed, ctx, path) => {
      const p = parsed.time;
      if (!p) return undefined;
      if (p.timeModule !== module) return undefined;
      return normaliseTime(p.timeModule, {
        culture: p.culture,
        kind: p.kind,
        era: p.era,
        fantastic: p.fantastic,
        biome: await ctx.folder.linkedBiome(p.biome === "homeland" ? undefined : p.biome, path),
        start: p.start,
        words: p.words,
        tone: p.tone,
        people: p.people,
        series: p.series,
        }, landLimits(ctx.catalogue));
    },
    owns: (parsed) => !!parsed.time,
    packName: (parsed) => parsed.time?.packName,
  },
});
