// Single tables brief §17.4: the tables of packages/core/src/data/tables/ are bundled as text and parsed on first use, so that loading the plugin parses none of them.
// The text is compact, and every character beyond Latin-1 is written as a JSON escape: V8 keeps a string with one such character at two bytes a character,
// and the tables are several megabytes. `JSON.parse` turns the escapes back into the characters.
import { readFileSync } from "node:fs";

const compact = (text) => JSON.stringify(JSON.parse(text)).replace(/[^\u0000-ÿ]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);

export const tablesAsText = {
  name: "tables-as-text",
  setup(build) {
    build.onLoad({ filter: /src[\\/]data[\\/]tables[\\/](runtime[\\/])?[^\\/]+\.json$/ }, (args) => ({ contents: compact(readFileSync(args.path, "utf8")), loader: "text" }));
  },
};
