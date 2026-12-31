// Batch 7a-2: adds entries to a JSON data file as text, one line each, so the file keeps its layout. Idempotent: an entry already in its array (by `p` or `w`) is left alone.
import { readFileSync, writeFileSync } from "node:fs";
import { dataPath } from "../tables/source/index.mjs";

/** The offsets of the opening and closing brackets of the array or object at `path`. */
export function span(text, path) {
  let i = 0;
  const space = () => { while (/\s/.test(text[i])) i++; };
  const string = () => { const from = i++; while (text[i] !== '"') i += text[i] === "\\" ? 2 : 1; return JSON.parse(text.slice(from, ++i)); };
  let found;
  const value = (at) => {
    space();
    const open = text[i];
    const from = i;
    if (open === '"') return string();
    if (open !== "{" && open !== "[") { while (!/[,\]}\s]/.test(text[i])) i++; return; }
    i++;
    for (let n = 0; ; n++) {
      space();
      if (text[i] === "}" || text[i] === "]") break;
      let key = String(n);
      if (open === "{") { key = string(); space(); i++; }
      value([...at, key]);
      space();
      if (text[i] === ",") i++;
    }
    if (at.join("/") === path) found = [from, i];
    i++;
  };
  value([]);
  if (!found) throw new Error(`no ${path}`);
  return found;
}

const closing = (text, path) => span(text, path)[1];

const line = (e) => JSON.stringify(e).replace(/":/g, '": ').replace(/,"/g, ', "');

export function edit(file, change) {
  const url = new URL(`../../${dataPath(file)}`, import.meta.url);
  let text = readFileSync(url, "utf8");
  let added = 0;
  const insert = (path, lines) => {
    const end = closing(text, path);
    const head = text.slice(0, end).replace(/\s+$/, "");
    const sep = /[[{]$/.test(head) ? "\n" : ",\n";
    const tail = text.slice(head.length, end);
    text = `${head}${sep}${lines.join(",\n")}${tail}${text.slice(end)}`;
  };
  const at = (path) => path.split("/").reduce((o, k) => o?.[k], JSON.parse(text));
  change({
    append(path, entries) {
      // A named-things pattern is a list, and two kinds may share one, so its key has the module and kind too.
      const key = (e) => (Array.isArray(e.p) ? JSON.stringify([e.m, e.p, e.k]) : e.p ?? e.w);
      const have = new Set(at(path).map(key));
      const fresh = entries.filter((e) => !have.has(key(e)));
      if (fresh.length === 0) return;
      added += fresh.length;
      insert(path, fresh.map((e) => `  ${line(e)}`));
    },
    /** Adds entries as they are, for a list where two may share a word (one word, two cultures or two kinds). */
    push(path, entries) {
      if (entries.length === 0) return;
      added += entries.length;
      insert(path, entries.map((e) => `  ${line(e)}`));
    },
    /** Rewrites one object of the file: `set` gives the keys to change or add. */
    set(path, keys) {
      const [from, to] = span(text, path);
      const next = { ...JSON.parse(text.slice(from, to + 1)), ...keys };
      if (JSON.stringify(next) === JSON.stringify(JSON.parse(text.slice(from, to + 1)))) return;
      added++;
      text = `${text.slice(0, from)}${line(next)}${text.slice(to + 1)}`;
    },
    /** An empty list under an object, where it has none by that name. */
    array(path, name) {
      if (!at(path)[name]) insert(path, [`   ${JSON.stringify(name)}: []`]);
    },
    read: at,
    /** A list of `lists`, made where the file has none by that name. */
    list(name, entries) {
      if (!at("lists")[name]) insert("lists", [`  ${JSON.stringify(name)}: []`]);
      this.append(`lists/${name}`, entries);
    },
    pool(name, entries) {
      if (!at("pools")[name]) insert("pools", [`    ${JSON.stringify(name)}: {"entries": []}`]);
      this.append(`pools/${name}/entries`, entries);
    },
  });
  JSON.parse(text);
  writeFileSync(url, text);
  console.log(file, added, "added or changed");
}
