// Name takeover's results (takeover brief §6): the native name, the adopted one, and the ways they can be inserted. The names themselves come from the module's definition.

import { setIcon } from "obsidian";
import { ICON_BULLET_INSERT, ICON_CHECKLIST_INSERT, ICON_TEXT_INSERT } from "./icons";
import { DEFAULT_TAKEOVER_INSERT_FORMAT, formatAdoptedName, TAKEOVER_INSERT_FORMATS, type TakeoverInsertFormat } from "nameforge-core/internal/takeover/format";

export interface AdoptedRow { native: string; adopted: string }

/** What the view needs from the modal. */
export interface TakeoverHost {
  buildSeedControls(container: HTMLElement): void;
  insertPlainText(text: string): void;
  insertNamesAsList(lines: string[], listType: "bullet" | "checklist"): void;
  setClearSelection(clear: () => void): void;
}

export class TakeoverView {
  private format: TakeoverInsertFormat = DEFAULT_TAKEOVER_INSERT_FORMAT;

  constructor(private readonly host: TakeoverHost) {}

  /** One row per adoption: native muted, then →, then the adopted name; selectable and insertable. */
  renderResults(container: HTMLElement | null, rows: AdoptedRow[]) {
    if (!container) return;
    container.empty();
    const list = container.createEl("ul", { cls: "nameforge-modal__results-list nameforge-modal__takeover-results" });
    const actions = container.createDiv({ cls: "nameforge-modal__results-actions" });
    this.host.buildSeedControls(actions.createDiv({ cls: "nameforge-modal__seed-group" }));

    const buttonsGroup = actions.createDiv({ cls: "nameforge-modal__results-buttons" });
    const formatSelect = buttonsGroup.createEl("select", {
      cls: "dropdown nameforge-modal__ageing-format",
      attr: { "aria-label": "Insert as", title: "Insert as" },
    });
    for (const f of TAKEOVER_INSERT_FORMATS) {
      const option = formatSelect.createEl("option", { text: f.label, value: f.id });
      option.selected = f.id === this.format;
    }
    formatSelect.addEventListener("change", () => {
      this.format = formatSelect.value as TakeoverInsertFormat;
    });
    const button = (icon: string, title: string) => {
      const b = buttonsGroup.createEl("button", {
        cls: "nameforge-modal__icon-action nameforge-modal__icon-action--lg",
        attr: { type: "button", title },
      });
      setIcon(b, icon);
      return b;
    };
    const insertButton = button(ICON_TEXT_INSERT, "Insert");
    const checklistButton = button(ICON_CHECKLIST_INSERT, "Insert checklist");
    const bulletButton = button(ICON_BULLET_INSERT, "Insert bullet list");

    const selected = (): AdoptedRow[] =>
      Array.from(list.querySelectorAll("li.is-selected")).map((el) => rows[Number((el as HTMLElement).dataset.index)]);
    const update = () => {
      const n = selected().length;
      insertButton.disabled = n !== 1;
      checklistButton.disabled = n === 0;
      bulletButton.disabled = n === 0;
    };
    this.host.setClearSelection(() => {
      list.querySelectorAll("li.is-selected").forEach((el) => el.classList.remove("is-selected"));
      update();
    });

    rows.forEach((row, i) => {
      const item = list.createEl("li", { attr: { "data-index": String(i) } });
      item.createSpan({ cls: "nameforge-modal__takeover-native", text: row.native });
      item.createSpan({ cls: "nameforge-modal__takeover-arrow", text: " → " });
      item.createSpan({ cls: "nameforge-modal__takeover-adopted", text: row.adopted });
      item.addEventListener("click", () => {
        item.classList.toggle("is-selected");
        update();
      });
    });
    if (rows.length === 0) list.createEl("li", { cls: "nameforge-modal__placeholder", text: "No names were adopted." });

    const formatted = () => selected().map((r) => formatAdoptedName(r.native, r.adopted, this.format));
    insertButton.addEventListener("click", () => {
      const [text] = formatted();
      if (text) this.host.insertPlainText(text);
    });
    checklistButton.addEventListener("click", () => {
      const lines = formatted();
      if (lines.length > 0) this.host.insertNamesAsList(lines, "checklist");
    });
    bulletButton.addEventListener("click", () => {
      const lines = formatted();
      if (lines.length > 0) this.host.insertNamesAsList(lines, "bullet");
    });
    update();
  }
}
