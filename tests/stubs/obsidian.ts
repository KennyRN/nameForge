// Minimal stand-in for the `obsidian` module so vault-facing helpers can be tested in Node.
import { FakeElement } from "../helpers/fakeDom";
export class TAbstractFile {
  constructor(public path: string) {
    this.name = path.split("/").pop() || "";
  }
  name: string;
}
export class TFile extends TAbstractFile {
  extension = "md";
  basename = this.name.replace(/\.md$/, "");
  content = "";
  stat = { mtime: 0, size: 0, ctime: 0 };
}
export class TFolder extends TAbstractFile {
  children: TAbstractFile[] = [];
}
export class Notice {
  constructor(public message: string) {
    headless.notices.push(message);
  }
}
export class App {}
export function normalizePath(path: string): string {
  const cleaned = path.replace(/[\\/]+/g, "/").replace(/^\/+|\/+$/g, "");
  return cleaned || "/";
}
export function addIcon(_id: string, _svg: string): void {}
// The recipe host parses and writes YAML through Obsidian; tests only need the names to resolve.
export function parseYaml(text: string): unknown {
  return headless.yaml ? headless.yaml.parse(text) : JSON.parse(text);
}
export function stringifyYaml(value: unknown): string {
  return headless.yaml ? headless.yaml.stringify(value) : JSON.stringify(value);
}

export function setIcon(): void {}

// ── The parts of Obsidian the modal needs to run without a screen (tests/helpers/headlessModal.ts) ──

/** Set by the headless modal: the last menu shown, and every dialogue opened and notice given, oldest first. */
export const headless: { menu?: Menu; modals: Modal[]; notices: string[]; yaml?: { parse(text: string): unknown; stringify(value: unknown): string } } = { modals: [], notices: [] };

export class Modal {
  modalEl = new FakeElement("div");
  titleEl = new FakeElement("div");
  contentEl = new FakeElement("div");
  constructor(public app: unknown) {}
  open(): void {
    headless.modals.push(this);
    this.onOpen();
  }
  close(): void {
    this.onClose();
  }
  onOpen(): void {}
  onClose(): void {}
}

export class MenuItem {
  title = "";
  checked = false;
  disabled = false;
  run?: () => unknown;
  setTitle(title: string): this { this.title = title; return this; }
  setChecked(checked: boolean): this { this.checked = checked; return this; }
  setDisabled(disabled: boolean): this { this.disabled = disabled; return this; }
  setIcon(): this { return this; }
  onClick(run: () => unknown): this { this.run = run; return this; }
}

export class Menu {
  items: (MenuItem | "separator")[] = [];
  addItem(build: (item: MenuItem) => unknown): this {
    const item = new MenuItem();
    build(item);
    this.items.push(item);
    return this;
  }
  addSeparator(): this { this.items.push("separator"); return this; }
  showAtMouseEvent(): this { headless.menu = this; return this; }
}

export class Setting {
  constructor(public containerEl: unknown) {}
}
export class FuzzySuggestModal extends Modal {}
export class Editor {}
export class Component {}
export const MarkdownRenderer = { render: async () => undefined };
