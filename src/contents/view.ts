// A place with its contents, on screen (docs/single-tables-brief.md §8.6). The page is built with the element helpers Obsidian adds, but nothing is imported from it: icons and text come in
// through `ContentsViewHost`.

import { type Contents, contentsGroups, rerollAll, rerollAnchor, rerollItem, rerollRest, setAnchor, togglePin } from "nameforge-core/internal/contents/engine";

export * from "nameforge-core/internal/contents/inputs";

export interface ContentsViewHost {
  setIcon(el: HTMLElement, icon: string): void;
  /** Writes a name, with its placeholders muted. */
  text(el: HTMLElement, text: string): void;
  icons: { redo: string; keep: string };
  /** The new state of the page after a press. */
  change(next: Contents): void;
}

export function renderContents(parent: HTMLElement, c: Contents, host: ContentsViewHost): void {
  const view = parent.createDiv({ cls: "nameforge-kit nameforge-contents" });
  const icon = (el: HTMLElement, name: string, title: string, run: () => void, on?: boolean) => {
    const b = el.createEl("button", { cls: `nameforge-modal__icon-action nameforge-kit__reroll${on ? " is-active" : ""}`, attr: { type: "button", title, "aria-label": title, ...(on === undefined ? {} : { "aria-pressed": String(on) }) } });
    host.setIcon(b, name);
    b.addEventListener("click", run);
  };
  const head = view.createDiv({ cls: "nameforge-kit__heading nameforge-contents__place" });
  host.text(head.createSpan({ cls: "nameforge-kit__name" }), c.anchor.text);
  icon(head, host.icons.redo, "New names for the place; its contents stay", () => host.change(rerollAnchor(c)));
  const others = c.anchor.candidates.filter((n) => n !== c.anchor.text);
  if (others.length > 0) {
    const row = view.createDiv({ cls: "nameforge-kit__summary" });
    row.appendText("or ");
    others.forEach((name, i) => {
      if (i > 0) row.appendText(", ");
      const b = row.createEl("button", { cls: "nameforge-contents__other", attr: { type: "button", title: "Use this name; anything named after the place follows" } });
      host.text(b, name);
      b.addEventListener("click", () => host.change(setAnchor(c, name)));
    });
  }
  for (const g of contentsGroups(c)) {
    view.createDiv({ cls: "nameforge-kit__heading" }).createSpan({ text: g.heading });
    const list = view.createEl("ul", { cls: "nameforge-kit__list" });
    for (const i of g.items) {
      const row = list.createEl("li").createDiv({ cls: "nameforge-contents__item" });
      host.text(row.createSpan(), i.text);
      const buttons = row.createSpan({ cls: "nameforge-contents__buttons" });
      icon(buttons, host.icons.keep, i.pinned ? "Kept: press to let it change" : "Keep this when the rest are redone", () => host.change(togglePin(c, i.index)), i.pinned);
      icon(buttons, host.icons.redo, "Redo this one", () => host.change(rerollItem(c, i.index)));
    }
  }
  const foot = view.createDiv({ cls: "nameforge-contents__foot" });
  const word = (text: string, title: string, run: () => void) => foot.createEl("button", { text, attr: { type: "button", title } }).addEventListener("click", run);
  word("Redo the rest", "Redo everything inside the place that isn't kept", () => host.change(rerollRest(c)));
  word("Redo all", "Redo the place's name and everything that isn't kept", () => host.change(rerollAll(c)));
}
