// The land clause of the place-name sentences (Land brief §6, Stellar brief §12.3): "‹any part› of ‹unknown country›", "‹the belts› of ‹a star system›", as segments, and the choices made in it.

import { availableTerrains, type Biome, BRITAIN, TERRAIN_CHOICES, biomeCatalogue, biomeInline } from "../biomes";
import { biomeLinkTitle, landClauseBiomeItems } from "../biomeMenus";
import { biomePhrase, SPACE_HEADING_TIP, terrainPhrase } from "../colonialSentence";
import type { PlaceLand } from "../names/placeRun";
import type { ModuleContext, SentenceChoice, SentenceSegment } from "./types";

export const DEFAULT_LAND: PlaceLand = { biome: undefined, terrain: "any" };

export interface LandClause {
  land: PlaceLand;
  /** The biome link's words where none is chosen. */
  defaultPhrase: string;
  part: "organic" | "new-land" | "established";
  /** Britain is the default, so the menu leaves it out. */
  britain?: boolean;
  /** Whether the space biomes are offered, last and under a heading. */
  space?: boolean;
}

export function landClause(o: LandClause, ctx: ModuleContext): SentenceSegment[] {
  const { land } = o;
  const biome = ctx.catalogue.find(land.biome);
  const terrains = biome ? availableTerrains(biome) : TERRAIN_CHOICES.filter((t) => t.id !== "any");
  const anyText = biome?.space && o.part !== "organic" ? "all" : "any part";
  const space = o.space ? ctx.catalogue.space.map((b, i): SentenceChoice => ({ id: b.id, label: b.phrase, title: b.guide, ...(i === 0 ? { heading: "Space", headingTip: SPACE_HEADING_TIP } : {}) })) : [];
  return [
    {
      field: "terrain",
      text: land.terrain === "any" ? anyText : terrainPhrase(land.terrain, ctx.biomes),
      title: "Terrain: the kind of land being named",
      choices: [{ id: "any", label: anyText }, ...terrains.map((t) => ({ id: t.id, label: terrainPhrase(t.id, ctx.biomes) }))],
      current: land.terrain,
    },
    " of ",
    {
      field: "biome",
      text: biome ? biomePhrase(land.biome, o.part, ctx.biomes) : o.defaultPhrase,
      title: biomeLinkTitle(biome, "Biome: the plants, wildlife, ground and seasons"),
      choices: [{ id: undefined, label: o.defaultPhrase }, ...landClauseBiomeItems(ctx.catalogue, !!o.britain), ...space],
      current: land.biome,
      ...(o.britain ? { biome: BRITAIN.id } : {}),
    },
  ];
}

/** A choice in the land clause. A biome without the terrain chosen before resets it to any. */
export function chooseLand(land: PlaceLand, field: string, id: string | undefined, ctx: ModuleContext): PlaceLand {
  if (field === "terrain") return { ...land, terrain: id ?? "any" };
  const next = ctx.catalogue.find(id);
  const keep = !next || land.terrain === "any" || availableTerrains(next).some((t) => t.id === land.terrain);
  return { biome: id, terrain: keep ? land.terrain : "any" };
}

/** The interstellar era's land: "‹all of space›", or "‹all› of ‹a sector›". */
export function spaceClause(land: PlaceLand, ctx: ModuleContext): SentenceSegment[] {
  const biome = ctx.catalogue.find(land.biome);
  const space = biome?.space ? biome : undefined;
  const all: SentenceChoice = { id: undefined, label: "all of space", title: "Each name is drawn at a scale of its own: a planet's moons, a star system, the local stars, a sector or the galaxy" };
  if (!space) {
    return [
      { field: "biome", text: all.label, title: all.title!, choices: [all, ...ctx.catalogue.space.map((b) => ({ id: b.id, label: `all of ${b.phrase}`, title: b.guide }))], current: undefined, biome: "planetary-system" },
    ];
  }
  return [
    {
      field: "terrain",
      text: land.terrain === "any" ? "all" : terrainPhrase(land.terrain, ctx.biomes),
      title: "Terrain: the kind of space being named",
      choices: [{ id: "any", label: "all" }, ...availableTerrains(space).map((t) => ({ id: t.id, label: terrainPhrase(t.id, ctx.biomes) }))],
      current: land.terrain,
    },
    " of ",
    { field: "biome", text: space.phrase, title: space.guide, choices: [all, ...ctx.catalogue.space.map((b) => ({ id: b.id, label: b.phrase, title: b.guide }))], current: space.id },
  ];
}

export function chooseSpace(land: PlaceLand, field: string, id: string | undefined, ctx: ModuleContext): PlaceLand {
  if (field === "terrain") return { ...land, terrain: id ?? "any" };
  return { biome: id, terrain: id !== undefined && id === ctx.catalogue.find(land.biome)?.id ? land.terrain : "any" };
}

/** " · desert · mountains" in a history line: a biome and a terrain, where either is chosen. */
export function landHistorySuffix(land: PlaceLand, custom: readonly Biome[], withBiome = true): string {
  const biome = biomeCatalogue(custom).find(land.biome);
  const terrain = [...TERRAIN_CHOICES, ...(biome?.customTerrains ?? [])].find((t) => t.id === land.terrain && t.id !== "any");
  return `${withBiome && biome ? ` · ${biomeInline(biome)}` : ""}${terrain ? ` · ${terrain.label.toLowerCase()}` : ""}`;
}

/** A biome as a preset writes it: its id, a link to the user's own, or nothing. */
export const biomeInPreset = (biome: Biome | undefined): string => (biome ? (biome.custom ? `[[${biome.label}]]` : biome.id) : "");

/** The same where no biome is the culture's homeland. A pack that replaces a built-in keeps the built-in's id. */
export const homelandInPreset = (id: string | undefined, ctx: ModuleContext): string => {
  const biome = ctx.catalogue.find(id);
  return (biome?.custom?.overrides ? id : biomeInPreset(biome)) || "homeland";
};
