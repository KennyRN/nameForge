// Batch 7a-2: adds entries to a JSON data file as text, one line each, so the file keeps its layout. Idempotent: an entry already in its array (by `p` or `w`) is left alone.
import { readFileSync, writeFileSync } from "node:fs";

/** The offset of the closing bracket of the array or object at `path`. */
function closing(text, path) {
  let i = 0;
  const space = () => { while (/\s/.test(text[i])) i++; };
  const string = () => { const from = i++; while (text[i] !== '"') i += text[i] === "\\" ? 2 : 1; return JSON.parse(text.slice(from, ++i)); };
  let found = -1;
  const value = (at) => {
    space();
    const open = text[i];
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
    if (at.join("/") === path) found = i;
    i++;
  };
  value([]);
  if (found < 0) throw new Error(`no ${path}`);
  return found;
}

const line = (e) => JSON.stringify(e).replace(/":/g, '": ').replace(/,"/g, ', "');

export function edit(file, change) {
  const url = new URL(`../../src/data/${file}`, import.meta.url);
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
      const have = new Set(at(path).map((e) => e.p ?? e.w));
      const fresh = entries.filter((e) => !have.has(e.p ?? e.w));
      if (fresh.length === 0) return;
      added += fresh.length;
      insert(path, fresh.map((e) => `  ${line(e)}`));
    },
    pool(name, entries) {
      if (!at("pools")[name]) insert("pools", [`    ${JSON.stringify(name)}: {"entries": []}`]);
      this.append(`pools/${name}/entries`, entries);
    },
  });
  JSON.parse(text);
  writeFileSync(url, text);
  console.log(file, added, "added");
}
