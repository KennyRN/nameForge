// Where a data file is (single tables brief §51): the files the tables are built from are here; every other data file is in packages/core/src/data, where the plugin reads it.
import { existsSync, readdirSync } from "node:fs";

/** The path of a data file from the repository root, by its name ("wilds.json" or "lens.json"). Scripts and tests run from the root. */
export const dataPath = (file) => (existsSync(`scripts/tables/source/${file}`) ? `scripts/tables/source/${file}` : `packages/core/src/data/${file}`);
/** The names of every data file, in both places, in order. */
export const dataFiles = () => [...readdirSync("packages/core/src/data"), ...readdirSync("scripts/tables/source")].filter((f) => f.endsWith(".json")).sort();
