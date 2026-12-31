// Tribes and kin groups.

import { type BiomeCatalogue, biomeInline } from "../../biomes";
import { TRIBAL_NAMES_HISTORY_NAME } from "../../sections";
import { findTradition, generateTribalNames, TRIBAL_TRADITIONS, tribalDetailsLine, tribalHistoryLabel, type TribalRegister } from "../../tribes/engine";
import { chooseTribal, type TribalField, tribalSentence, type TribalSentenceLimits, type TribalSentenceState, tribalSentenceText } from "../../tribes/sentence";
import { defineModule } from "../define";
import type { CoreEnv } from "../types";

const tribalLimits = (catalogue: BiomeCatalogue): TribalSentenceLimits => ({ biomes: catalogue.all, findBiome: (id) => catalogue.find(id), hostile: true });

export const tribalNames = (env: CoreEnv) => defineModule<TribalSentenceState>(env, {
  id: "tribalNames",
  defaultState: () => ({ tradition: "general", groupType: undefined, biome: undefined, terrain: "any", register: "plain", perspective: undefined, hostile: false }),
  sentence: (state, ctx) => tribalSentence(state, tribalLimits(ctx.catalogue)),
  choose: (state, field, id, ctx) => chooseTribal(state, field as TribalField, id, (x) => ctx.catalogue.find(x)),
  choiceNotice: (before, after) => (after.hostile && !before.hostile ? "Hostile names are on: some results will be insults one people used for another." : undefined),
  sentenceText: (state, ctx) => tribalSentenceText(tribalSentence(state, tribalLimits(ctx.catalogue))),
  async run(state, request, folder) {
    const catalogue = await folder.readyCatalogue();
    const chosen = catalogue.find(state.biome);
    const guards = await folder.tribalGuards();
    const result = generateTribalNames({
      catalogue,
      tradition: state.tradition,
      ...(chosen?.custom ? { biomeData: chosen } : { biome: state.biome }),
      terrain: state.terrain,
      safeguards: guards.safeguards,
      register: state.register as TribalRegister,
      groupType: state.groupType,
      perspective: state.perspective,
      hostile: !!state.hostile,
      count: request.count,
      seed: request.seed,
    });
    return {
      seed: result.seed,
      items: result.names.map((n) => {
        const also = n.alternativeNames.length > 0 ? ` Also: ${n.alternativeNames.join(" · ")}` : "";
        const echo = n.echoesReal ? " Echoes a real historical name." : "";
        return { text: n.name, hasPlaceholder: false, etymology: `${tribalDetailsLine(n, catalogue)}\n${n.origin}${also}${echo}` };
      }),
      history: tribalHistoryLabel(TRIBAL_NAMES_HISTORY_NAME, state.tradition, state.biome, state.register as TribalRegister, state.terrain, (await folder.biomes()).biomes),
      notices: [...result.notices, ...guards.notices],
    };
  },
  preset: {
    suggestedName: (state, ctx) => {
      const biome = ctx.catalogue.find(state.biome);
      return `${(findTradition(state.tradition) ?? TRIBAL_TRADITIONS[0]).label} · ${biome ? biomeInline(biome) : "homeland"}`;
    },
    fields: (state, ctx) => {
      const biome = ctx.catalogue.find(state.biome);
      return {
        tradition: state.tradition,
        biome: biome ? (biome.custom ? `[[${biome.label}]]` : biome.id) : "homeland",
        terrain: state.terrain || "any",
        register: state.register,
        groupType: state.groupType ?? "any",
        perspective: state.perspective ?? "any",
        hostile: !!state.hostile,
      };
    },
    read: async ({ preset: p }, ctx, path) =>
    p && {
      tradition: p.tradition,
      groupType: p.groupType === "any" ? undefined : p.groupType,
      biome: await ctx.folder.linkedBiome(p.biome === "homeland" ? undefined : p.biome, path),
      terrain: p.terrain,
      register: p.register,
      perspective: p.perspective === "any" ? undefined : p.perspective,
      hostile: p.hostile,
    },
    owns: (parsed) => !!parsed.preset,
    packName: (parsed) => parsed.preset?.packName,
  },
});
