// A small stand-in for the page, with Obsidian's element helpers: enough for nameForge's modal to build itself, be clicked and be read. It draws nothing and measures nothing.

interface ElOptions { cls?: string | string[]; text?: string; attr?: Record<string, string | number | boolean | null>; title?: string; type?: string; value?: string; placeholder?: string; href?: string }
type Listener = (event: Record<string, unknown>) => unknown;

/** One step of a selector: a tag, classes, or both ("li.is-selected"). */
const stepMatches = (el: FakeElement, step: string): boolean => {
  const [tag, ...classes] = step.split(".");
  return (!tag || el.tagName === tag.toUpperCase()) && classes.every((c) => el.hasClass(c));
};

export class FakeElement {
  tagName: string;
  parentElement: FakeElement | null = null;
  children: FakeElement[] = [];
  /** Text and elements, in order. */
  private nodes: (string | FakeElement)[] = [];
  private classes = new Set<string>();
  private attributes = new Map<string, string>();
  private listeners = new Map<string, Listener[]>();
  private hidden = false;
  value = "";
  disabled = false;
  selected = false;
  checked = false;
  offsetHeight = 0;
  offsetWidth = 0;
  offsetLeft = 0;
  scrollTop = 0;
  style = { setProperty: () => undefined, removeProperty: () => undefined } as Record<string, unknown>;
  dataset: Record<string, string>;
  classList = {
    add: (...c: string[]) => this.addClass(...c),
    remove: (...c: string[]) => this.removeClass(...c),
    contains: (c: string) => this.hasClass(c),
    toggle: (c: string, on?: boolean) => {
      const next = on ?? !this.hasClass(c);
      this.toggleClass(c, next);
      return next;
    },
  };

  constructor(tag: string) {
    this.tagName = tag.toUpperCase();
    this.dataset = new Proxy({} as Record<string, string>, {
      get: (_t, key) => this.attributes.get(`data-${String(key)}`),
      set: (_t, key, value) => (this.attributes.set(`data-${String(key)}`, String(value)), true),
    });
  }

  createEl(tag: string, options: ElOptions | string = {}, build?: (el: FakeElement) => void): FakeElement {
    const o = typeof options === "string" ? { cls: options } : options;
    const el = new FakeElement(tag);
    for (const c of Array.isArray(o.cls) ? o.cls : (o.cls ?? "").split(" ")) if (c) el.addClass(c);
    for (const [k, v] of Object.entries(o.attr ?? {})) if (v !== null) el.setAttribute(k, String(v));
    if (o.title) el.setAttribute("title", o.title);
    if (o.value !== undefined) el.value = o.value;
    if (o.text !== undefined) el.setText(o.text);
    this.appendChild(el);
    build?.(el);
    return el;
  }
  createDiv(options?: ElOptions | string): FakeElement { return this.createEl("div", options); }
  createSpan(options?: ElOptions | string): FakeElement { return this.createEl("span", options); }
  appendChild(el: FakeElement): FakeElement {
    el.remove();
    el.parentElement = this;
    this.nodes.push(el);
    this.children.push(el);
    return el;
  }
  appendText(text: string): void { this.nodes.push(text); }
  empty(): void {
    for (const c of this.children) c.parentElement = null;
    this.nodes = [];
    this.children = [];
  }
  remove(): void {
    const parent = this.parentElement;
    if (!parent) return;
    parent.nodes = parent.nodes.filter((n) => n !== this);
    parent.children = parent.children.filter((n) => n !== this);
    this.parentElement = null;
  }
  insertBefore(el: FakeElement, before: FakeElement | null): FakeElement {
    this.appendChild(el);
    if (!before || before.parentElement !== this) return el;
    this.nodes.pop();
    this.children.pop();
    this.nodes.splice(this.nodes.indexOf(before), 0, el);
    this.children.splice(this.children.indexOf(before), 0, el);
    return el;
  }
  setText(text: string): void { this.textContent = text; }
  get textContent(): string { return this.nodes.map((n) => (typeof n === "string" ? n : n.textContent)).join(""); }
  set textContent(text: string) {
    this.empty();
    if (text) this.nodes.push(String(text));
  }

  addClass(...names: string[]): void { for (const n of names) this.classes.add(n); }
  removeClass(...names: string[]): void { for (const n of names) this.classes.delete(n); }
  toggleClass(name: string, on: boolean): void { if (on) this.addClass(name); else this.removeClass(name); }
  hasClass(name: string): boolean { return this.classes.has(name); }
  setAttribute(name: string, value: string): void { this.attributes.set(name, String(value)); }
  getAttribute(name: string): string | null { return name === "class" ? [...this.classes].join(" ") : this.attributes.get(name) ?? null; }
  removeAttribute(name: string): void { this.attributes.delete(name); }

  hide(): void { this.hidden = true; }
  show(): void { this.hidden = false; }
  toggle(on: boolean): void { this.hidden = !on; }
  /** Whether it and everything around it is shown. */
  isShown(): boolean { return !this.hidden && (this.parentElement?.isShown() ?? true); }

  addEventListener(type: string, run: Listener): void { this.listeners.set(type, [...(this.listeners.get(type) ?? []), run]); }
  removeEventListener(type: string, run: Listener): void { this.listeners.set(type, (this.listeners.get(type) ?? []).filter((l) => l !== run)); }
  /** Runs the listeners of this element alone (nothing here relies on bubbling). */
  trigger(type: string, event: Record<string, unknown> = {}): void {
    for (const run of this.listeners.get(type) ?? []) run({ type, target: this, preventDefault: () => undefined, stopPropagation: () => undefined, ...event });
  }
  click(): void { this.trigger("click"); }
  setCssProps(): void {}
  setCssStyles(): void {}
  getText(): string { return this.textContent; }
  focus(): void {}
  blur(): void {}
  select(): void {}
  scrollIntoView(): void {}
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  contains(other: unknown): boolean { return other === this || this.children.some((c) => c.contains(other)); }

  /** Every element below this one, in reading order. */
  all(): FakeElement[] { return this.children.flatMap((c) => [c, ...c.all()]); }
  matches(selector: string): boolean {
    return selector.split(",").some((one) => {
      const steps = one.trim().split(/\s+/);
      if (!stepMatches(this, steps.pop()!)) return false;
      let el = this.parentElement;
      while (steps.length > 0) {
        while (el && !stepMatches(el, steps[steps.length - 1])) el = el.parentElement;
        if (!el) return false;
        steps.pop();
        el = el.parentElement;
      }
      return true;
    });
  }
  querySelectorAll(selector: string): FakeElement[] { return this.all().filter((el) => el.matches(selector)); }
  querySelector(selector: string): FakeElement | null { return this.querySelectorAll(selector)[0] ?? null; }
  closest(selector: string): FakeElement | null {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let el: FakeElement | null = this;
    while (el && !el.matches(selector)) el = el.parentElement;
    return el;
  }
}
