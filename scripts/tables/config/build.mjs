// Single tables brief §17.2, §18.2 and §51 (milestone 7): what the engines read besides shapes, words and region rows. `buildConfig` puts each module family's
// settings together, for the build's own passes. `splitConfig` then divides them between the two files the plugin reads: a module's kinds, eras and labels go to tags.json
// (`modules`), and the rest (safeguards, caps, series, sizes) to module-config.json. The weights by flag and the homelands are hand-written lens data (lens.json `placeWeights`).
import { readJson } from "../lib.mjs";

const without = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
const pick = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => keys.includes(k)));
const source = (name) => readJson(`scripts/tables/source/${name}.json`);

export function buildConfig() {
  const W = source("wilds"), T = source("waters"), P = source("places"), R = source("route-names"), N = source("north5a"), V = source("settlement-vocab");
  return {
    wilds: without(W, ["$comment", "shapes", "cultureShapes", "regionTags", "biomeTags"]),
    places: without(P, ["$comment", "shapes", "cultureShapes", "regionTags", "biomeTags"]),
    waters: { ...without(T, ["$comment", "shapes", "cultureShapes", "regionTags", "biomeTags", "hyper"]), hyper: without(T.hyper, ["shapes"]) },
    routes: without(R, ["$comment", "shapes", "cultureShapes", "regions"]),
    north5a: {
      // The batch's own region tags (`regionTags`): fill/people.ts reads their names. The rows are in regions.json.
      wilds: { regionTagKeys: Object.keys(N.wilds.regionTags) },
      waters: { regionTagKeys: Object.keys(N.waters.regionTags) },
      deities: N.deities,
      nounPools: N.nounPools,
    },
    vocab: without(V, ["$comment", "pools"]),
  };
}

/** What of a one-module file is the module's own entry in tags.json. */
const ENTRY = ["any", "eras", "kinds"];
/** The one-module parts: the module's name in tags.json, and where its settings are. */
const SINGLE = { hyperCharts: ["waters", "hyper"], routeNames: ["routes"], deities: ["deities"], streetNames: ["streets"], innNames: ["inns"], buildingNames: ["buildings"], monumentNames: ["monuments"] };

/** The modules of tags.json and the module configuration, from the families' settings (`config`) and the urban files without their lists (`urban`). */
export function splitConfig(config, urban) {
  const rest = structuredClone({ ...config, ...urban });
  const modules = {};
  for (const family of ["wilds", "places", "waters"]) {
    for (const [key, entry] of Object.entries(rest[family].modules)) modules[key] = { family, ...entry };
    delete rest[family].modules;
  }
  for (const [key, path] of Object.entries(SINGLE)) {
    const parent = path.slice(0, -1).reduce((o, k) => o[k], rest), last = path[path.length - 1];
    modules[key] = { family: path.join("."), ...pick(parent[last], ENTRY) };
    parent[last] = without(parent[last], ENTRY);
  }
  return { modules, moduleConfig: rest };
}
