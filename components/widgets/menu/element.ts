/**
 * Binding of the menu: trigger, items, events, focus, keyboard, ARIA and the markup that carries
 * them. The entry of the installed design draws it; without one, it renders headless. Icons of the
 * design by their meaning: check on a checked item, submenu on an item that opens one, pointing to
 * the end of the line.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { MenuBehavior, towards, type Check, type MenuItem } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import type { AriaTarget } from '../../shared/aria';
import { menuHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export interface MenuActionDetail { value: string }
export type { MenuItem };

/** Attributes that the items are read from, see readMenu. */
const ATTRIBUTES = ['value', 'label', 'disabled', 'selected', 'supporting', 'end', 'shortcut', 'slot', 'data-supporting', 'data-end', 'data-shortcut', 'data-tone', 'data-check', 'data-keep-open'];

/** One character that can be typed, or none (CMP-menu-items-and-submenus §7): Space chooses. */
const oneChar = (value: string | null | undefined) => (value && [...value].length === 1 && value.trim() ? value : '');

/** The names aria-keyshortcuts gives keys whose character it takes for a separator. */
const KEY_NAMES: Record<string, string> = { '+': 'Plus' };

/** Keys of the elements the items are read from, so that an item stays itself across reads. */
const keys = new WeakMap<Element, string>();
let counted = 0;
const keyOf = (source: Element) => {
  let key = keys.get(source);
  if (!key) keys.set(source, key = String(++counted));
  return key;
};

/** An item and where it was read from, for its icon. */
interface Read { items: MenuItem[]; sources: Map<MenuItem, Element> }

/**
 * Reads the items of a menu from its children (CMP-menu-items-and-submenus): <option> is an item,
 * <optgroup> a group of them, and an <h5-menu> in it an item with a submenu, named by its label.
 * data-check="single" or "multiple" on a group makes its items checkable, <option selected> is
 * checked, data-keep-open on a group leaves the menu open on a choice. data-supporting of an
 * option, supporting of a submenu, is a second line. data-tone="error" on an option marks an action
 * that destroys (DSGN-tones-by-meaning); any other tone is none. data-end and data-shortcut, end
 * and shortcut of a submenu, are its end text and its key (CMP-menu-items-and-submenus,
 * CMP-menu-items-and-submenus). A <p> is a line of text and an <hr> a separator
 * (CMP-menu-items-and-submenus).
 */
export function readMenu(host: Element): Read {
  const sources = new Map<MenuItem, Element>();
  const walk = (container: Element, group: { label: string; check: Check; keepOpen: boolean; disabled: boolean }): MenuItem[] =>
    [...container.children].flatMap((child): MenuItem[] => {
      if (child instanceof HTMLParagraphElement || child instanceof HTMLHRElement) {
        const line = child instanceof HTMLParagraphElement;
        const item: MenuItem = {
          value: '', label: line ? child.textContent?.trim() ?? '' : '', group: group.label, disabled: true, supporting: '', end: '', shortcut: '',
          key: keyOf(child), kind: line ? 'line' : 'separator', check: '', checked: false, keepOpen: false, items: null,
        };
        // For its group, as an item's.
        sources.set(item, child);
        return [item];
      }
      if (child instanceof HTMLOptionElement) {
        const item: MenuItem = {
          value: child.value, label: child.label, group: group.label, disabled: child.disabled || group.disabled,
          supporting: child.dataset.supporting ?? '', end: child.dataset.end ?? '', shortcut: oneChar(child.dataset.shortcut), key: keyOf(child), check: group.check, checked: !!group.check && child.hasAttribute('selected'),
          keepOpen: group.keepOpen, items: null, ...(child.dataset.tone === 'error' ? { tone: 'error' as const } : {}),
        };
        sources.set(item, child);
        return [item];
      }
      // By its tag: it may not be upgraded yet when the menu reads it.
      if (child.localName === host.localName) {
        const disabled = child.hasAttribute('disabled') || group.disabled;
        const item: MenuItem = {
          value: '', label: child.getAttribute('label') ?? '', group: group.label, disabled, supporting: child.getAttribute('supporting') ?? '',
          end: child.getAttribute('end') ?? '', shortcut: oneChar(child.getAttribute('shortcut')), key: keyOf(child), check: '', checked: false, keepOpen: false, items: walk(child, { label: '', check: '', keepOpen: false, disabled }),
        };
        sources.set(item, child);
        return [item];
      }
      if (!(child instanceof HTMLOptGroupElement)) return [];
      const disabled = child.disabled || group.disabled;
      const check = child.dataset.check, keepOpen = child.hasAttribute('data-keep-open');
      return walk(child, { label: child.label, check: check === 'single' || check === 'multiple' ? check : '', keepOpen, disabled });
    });
  return { items: walk(host, { label: '', check: '', keepOpen: false, disabled: false }), sources };
}

/**
 * How long the pointer rests on an item before its submenu opens, and how long a way toward an open
 * submenu is kept (CMP-menu-items-and-submenus).
 */
export const HOVER_DELAY = 150;
export const GRACE = 300;

/**
 * Reads its items from <option> and <optgroup> children, see readMenu. The button that opens it is
 * in the slot "trigger".
 */
export abstract class MenuElement extends FacetElement {
  static properties: PropertyDeclarations = {
    disabled: { type: Boolean, reflect: true },
  };
  declare disabled: boolean;

  protected static readonly component = 'menu';
  declare protected readonly designIcon: DesignIcon<'menu'>;
  /** Without a design: the headless menu. An entry of the installed design replaces it. */
  static styles = menuHeadless;

  protected behavior = new MenuBehavior((reaction, value) => {
    this.requestUpdate();
    // At once: when the action is reported, the menu is closed and the focus is back. A dialog
    // opened by it returns the focus there. Not for new items, whose elements are not drawn yet:
    // updated syncs them, and the focus stays on its item (CMP-menu-items-and-submenus §23).
    if (!this.reading) this.sync();
    if (reaction) this.dispatchEvent(new CustomEvent<MenuActionDetail>(reaction, { detail: { value: value! }, bubbles: true, composed: true }));
  });
  private observer?: MutationObserver;
  /** While the items of the page are read. */
  private reading = false;
  private sources = new Map<MenuItem, Element>();
  /**
   * Copies of the icons, by the element they were read from, so that a render does not replace
   * them.
   */
  private copies = new WeakMap<Element, Node[]>();
  /** Whether an update is rendering, see the constructor. */
  private rendering = false;
  /** The submenu that opens when the pointer rests on its item. */
  private hoverTimer?: ReturnType<typeof setTimeout>;
  /** The id of the item under the pointer. */
  private pointed?: string;
  /**
   * The lines of each open menu and submenu, by its path, and what the live region says of them
   * since they changed (CMP-menu-items-and-submenus §17).
   */
  private lines = new Map<string, string>();
  private announced = '';
  /** Whether the focus was in the menu before the update, which may remove its item. */
  private focusWithin = false;
  /**
   * The way from an item toward its open submenu: its level, the triangle, until when it counts,
   * and the item that waits on it.
   */
  private grace?: { depth: number; from: { x: number; y: number }; a: DOMPoint; b: DOMPoint; until: number; timer?: ReturnType<typeof setTimeout> };

  constructor() {
    super();
    this.disabled = false;
    this.addEventListener('focusout', (e) => {
      const to = e.relatedTarget as Node | null;
      // Also fires when the whole window loses the focus. Then the menu stays. A render that
      // replaces the item with the focus does not close it either: sync gives the focus back.
      if (!this.rendering && !this.contains(to) && document.hasFocus()) this.behavior.close();
    });
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.isSubmenu) return;
    const read = () => {
      const { items, sources } = readMenu(this);
      this.sources = sources;
      this.copies = new WeakMap();
      this.reading = true;
      try { this.behavior.configure({ options: items }); } finally { this.reading = false; }
    };
    this.observer = new MutationObserver(read);
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
    read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopHover();
    this.observer?.disconnect();
    this.behavior.close();
  }

  willUpdate() {
    if (this.behavior.state.disabled !== this.disabled) this.behavior.configure({ disabled: this.disabled });
    // A line that changes, comes, or goes in a menu or submenu that stays open is announced, with
    // the lines left; when none is left, nothing is. Opening is not.
    const { open, options, submenus } = this.behavior.state, path = this.path;
    const lists = open ? [options, ...submenus.map((s) => s.options)] : [];
    // Each list by the keys of the items that open it, which stay when items come before them.
    const ids = lists.map((_, i) => lists.slice(0, i).map((items, j) => items[path[j]!]?.key).join('/'));
    const lines = new Map(lists.map((items, i) => [ids[i]!, items.filter((o) => o.kind === 'line').map((o) => o.label).join('. ')]));
    if (!open) this.announced = '';
    for (const [at, text] of lines) {
      const was = this.lines.get(at);
      if (was !== undefined && was !== text) this.announced = text;
    }
    this.lines = lines;
  }

  protected performUpdate() {
    // Before the render, which may remove the item with the focus.
    const root = this.renderRoot as ShadowRoot | undefined;
    this.focusWithin = !!root?.querySelector('[part="menu"]')?.contains(root.activeElement);
    this.rendering = true;
    try { super.performUpdate(); } finally { this.rendering = false; }
  }

  updated() {
    super.updated();
    this.sync();
  }

  get open() { return this.behavior.state.open; }
  show() { this.act(() => this.behavior.open()); }
  close() { this.behavior.close(); }

  /**
   * A menu inside a menu is a submenu of it: it renders nothing, the menu around it reads its
   * items.
   */
  protected get isSubmenu() { return !!this.parentElement?.closest(this.localName); }

  private get trigger() { return this.querySelector<HTMLElement>(':scope > [slot="trigger"]'); }

  /**
   * Paths of the items whose submenu is open, as in their ids: "2", "2-0", … The last one is the
   * item with the keyboard.
   */
  private get path(): number[] {
    const { open, active, submenus } = this.behavior.state;
    return open ? [active, ...submenus.map((s) => s.active)] : [];
  }

  /**
   * Path of the item with the keyboard: without a submenu that the pointer opened, which has no
   * active item.
   */
  private get keyboardPath(): number[] {
    const path = this.path;
    return path.at(-1) === -1 ? path.slice(0, -1) : path;
  }

  /** Behavior to popovers, focus and trigger. */
  private sync() {
    const list = this.renderRoot?.querySelector<HTMLElement>('[part="menu"]');
    if (!list) return;
    const { open } = this.behavior.state, { trigger } = this, path = this.path;
    if (!open) this.stopHover();
    trigger?.setAttribute('aria-haspopup', 'menu');
    trigger?.setAttribute('aria-expanded', String(open));
    const expanded = new Set(path.slice(0, -1).map((_, i) => path.slice(0, i + 1).join('-')));
    const focused = this.keyboardPath;
    // Submenus before the menu: inner ones close first, and outer ones open first, so that they are
    // below.
    const submenus = [...list.querySelectorAll<HTMLElement>('[part~="submenu"]')];
    // Before the submenus close, which takes the focus out of them. Not :focus-within, which
    // Chromium and WebKit do not match for the item of an open submenu.
    const within = this.focusWithin || list.contains((this.renderRoot as ShadowRoot).activeElement);
    this.focusWithin = false;
    for (const menu of submenus) if (!expanded.has(menu.dataset.path!) && menu.matches(':popover-open')) menu.hidePopover();
    if (open !== list.matches(':popover-open')) {
      if (!open && within) trigger?.focus();
      if (open) list.ariaLabel = trigger?.ariaLabel || trigger?.textContent?.trim() || null;
      if (this.isConnected) list.togglePopover(open);
    }
    if (open && this.isConnected) for (const menu of submenus) if (expanded.has(menu.dataset.path!) && !menu.matches(':popover-open')) menu.showPopover();
    const item = open && list.querySelector<HTMLElement>(`#item-${focused.join('-')}`);
    if (item && !item.matches(':focus')) item.focus();
    // Lines alone, such as "Reading…": the menu itself has the keyboard
    // (CMP-menu-items-and-submenus).
    else if (open && !item && !list.matches(':focus-within')) list.focus();
  }

  /** The menu has no name of its own: it takes the one of the element, see ACC-names-from-page. */
  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="menu"]'), named: false }];
  }

  render() {
    if (this.isSubmenu) return nothing;
    return html`
      <span part="trigger" @mousedown=${(e: Event) => { if (this.open) e.preventDefault(); }}
        @click=${() => this.act(() => this.behavior.toggle())} @keydown=${this.onTriggerKey}>
        <slot name="trigger" @slotchange=${() => this.sync()}></slot></span>
      <div part="menu" role="menu" popover="manual" tabindex="-1" aria-describedby=${this.lineIds(this.behavior.state.options, []) || nothing}
        @mousedown=${(e: Event) => e.preventDefault()} @keydown=${this.onKey}>
        ${this.level(this.behavior.state.options, [])}
      </div>
      <div class="status" role="status">${this.announced}</div>`;
  }

  /**
   * The items of the menu or of a submenu, in their groups. path: of the item that opens it, empty
   * for the menu.
   */
  private level(items: MenuItem[], path: number[]): unknown[] {
    const out: unknown[] = [];
    for (let i = 0; i < items.length;) {
      const group = items[i]!.group, first = this.sourceGroup(items[i]!);
      const at: number[] = [];
      while (i < items.length && this.sourceGroup(items[i]!) === first) at.push(i++);
      // By key: an item keeps its element, and the focus, when items come before it
      // (CMP-menu-items-and-submenus §23).
      const entries = repeat(at, (j) => items[j]!.key, (j) => this.item(items[j]!, [...path, j]));
      out.push(first ? html`<div role="group" aria-label=${group || nothing}>${group ? html`<div part="group" aria-hidden="true">${group}</div>` : nothing}${entries}</div>`
        : entries);
    }
    return out;
  }

  /**
   * The ids of the lines of a menu or submenu, which describe it (CMP-menu-items-and-submenus §17).
   */
  private lineIds(items: MenuItem[], path: number[]) {
    return items.flatMap((o, i) => (o.kind === 'line' ? [`line-${[...path, i].join('-')}`] : [])).join(' ');
  }

  /** The <optgroup> that an item is in, below its menu or submenu. null: none. */
  private sourceGroup(item: MenuItem): Element | null {
    const parent = this.sources.get(item)?.parentElement;
    return parent instanceof HTMLOptGroupElement ? parent : null;
  }

  private item(item: MenuItem, path: number[]) {
    const id = path.join('-'), depth = path.length - 1, index = path.at(-1)!;
    if (item.kind === 'line') return html`<div part="line" id="line-${id}" role="none"><span>${item.label}</span></div>`;
    if (item.kind === 'separator') return html`<div part="separator" role="separator"></div>`;
    const described = [item.supporting ? `supporting-${id}` : '', item.end ? `end-${id}` : ''].filter(Boolean).join(' ');
    const role = item.check === 'single' ? 'menuitemradio' : item.check === 'multiple' ? 'menuitemcheckbox' : 'menuitem';
    const icon = this.icon(item), submenu = !!item.items;
    // Open while its item is on the way to the item with the keyboard.
    const expanded = submenu ? String(this.path.length > path.length && this.path.slice(0, path.length).join('-') === id) : nothing;
    const entry = html`<div part="option" id="item-${id}" role=${role} tabindex="-1" aria-disabled=${item.disabled}
      aria-checked=${item.check ? String(item.checked) : nothing} aria-haspopup=${submenu ? 'menu' : nothing} aria-expanded=${expanded}
      aria-labelledby="label-${id}" aria-describedby=${described || nothing} aria-keyshortcuts=${KEY_NAMES[item.shortcut] ?? (item.shortcut || nothing)} data-tone=${item.tone ?? nothing}
      class="${item.check ? 'checkable' : ''} ${icon ? 'has-icon' : ''} ${submenu ? 'has-submenu' : ''} ${item.supporting ? 'two-line' : ''}"
      style=${submenu ? `anchor-name: --item-${id}` : nothing}
      @click=${() => this.behavior.choose(index, depth)}
      @pointermove=${(e: PointerEvent) => this.onPointer(e, depth, index, id)} @pointerleave=${(e: PointerEvent) => this.onLeave(e, depth, id)}>
      ${item.check ? html`<span part="check" aria-hidden="true">${item.checked ? html`<svg viewBox="0 0 24 24">${this.designIcon('check')}</svg>` : nothing}</span>` : nothing}
      ${icon ? html`<span part="icon" aria-hidden="true">${icon}</span>` : nothing}
      <span part="text"><span part="label" id="label-${id}">${item.label}</span>${item.supporting
        ? html`<span part="supporting" id="supporting-${id}">${item.supporting}</span>` : nothing}</span>
      ${item.end ? html`<span part="end" id="end-${id}">${item.end}</span>` : nothing}
      ${item.shortcut ? html`<span part="shortcut" aria-hidden="true">${item.shortcut}</span>` : nothing}
      ${submenu ? html`<span part="arrow" aria-hidden="true"><svg viewBox="0 0 24 24">${this.designIcon('submenu')}</svg></span>` : nothing}
    </div>`;
    if (!item.items) return entry;
    return html`<div role="none">${entry}<div part="menu submenu" role="menu" popover="manual" data-path=${id}
      aria-label=${item.label} aria-describedby=${this.lineIds(item.items, path) || nothing} style="position-anchor: --item-${id}">${this.level(item.items, path)}</div></div>`;
  }

  /**
   * Copies of the elements in an <option>, or of those in the slot "icon" of a submenu: its icon.
   */
  private icon(item: MenuItem): Node[] | null {
    const source = this.sources.get(item);
    if (!source) return null;
    let copies = this.copies.get(source);
    if (!copies) {
      const own = source instanceof HTMLOptionElement ? [...source.children] : [...source.children].filter((c) => c.slot === 'icon');
      copies = own.map((c) => c.cloneNode(true));
      this.copies.set(source, copies);
    }
    return copies.length ? copies : null;
  }

  private stopHover() {
    clearTimeout(this.hoverTimer);
    clearTimeout(this.grace?.timer);
    this.grace = undefined;
  }

  /**
   * The pointer is on an item (CMP-menu-items-and-submenus): it becomes active, and its submenu
   * opens when the pointer rests on it. Not on touch, where a tap opens it as a click. On the way
   * to an open submenu, other items of its level wait until the way is left or the time is up.
   */
  private onPointer(e: PointerEvent, depth: number, index: number, id: string) {
    if (e.pointerType === 'touch') return;
    const { grace } = this;
    if (grace && grace.depth === depth) {
      const left = grace.until - Date.now();
      if (left > 0 && towards({ x: e.clientX, y: e.clientY }, grace.from, grace.a, grace.b)) {
        clearTimeout(grace.timer);
        grace.timer = setTimeout(() => this.enter(depth, index, id), left);
        return;
      }
    }
    if (this.pointed !== id) this.enter(depth, index, id);
  }

  /**
   * The pointer came onto an item: it becomes active, its submenu opens unless the pointer leaves
   * it first.
   */
  private enter(depth: number, index: number, id: string) {
    this.stopHover();
    this.pointed = id;
    this.behavior.point(depth, index);
    this.hoverTimer = setTimeout(() => this.behavior.peek(depth), HOVER_DELAY);
  }

  /** Leaving an item with an open submenu: the triangle toward the near edge of the submenu. */
  private onLeave(e: PointerEvent, depth: number, id: string) {
    if (e.pointerType === 'touch') return;
    clearTimeout(this.hoverTimer);
    this.pointed = undefined;
    const menu = this.renderRoot.querySelector<HTMLElement>(`[data-path="${id}"]`);
    if (!menu?.matches(':popover-open')) return;
    const r = menu.getBoundingClientRect(), x = r.left >= e.clientX ? r.left : r.right;
    this.grace = { depth, from: { x: e.clientX, y: e.clientY }, a: new DOMPoint(x, r.top), b: new DOMPoint(x, r.bottom), until: Date.now() + GRACE };
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.willUpdate();
    action();
  }

  private onTriggerKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    this.show();
    if (e.key === 'ArrowUp') this.behavior.move(Infinity);
  }

  private onKey(e: KeyboardEvent) {
    const b = this.behavior;
    // The arrow to the end of the line opens a submenu, the one to its start closes it: right and
    // left, or the other way in right-to-left.
    const rtl = getComputedStyle(this).direction === 'rtl';
    const [inward, outward] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), Home: () => b.move(-Infinity), End: () => b.move(Infinity),
      Enter: () => b.choose(), ' ': () => b.choose(), Tab: () => b.close(), Escape: () => { if (!b.collapse()) b.close(); },
      [inward]: () => { if (b.focused?.items) b.expand(); },
      [outward]: () => { b.collapse(); },
    };
    const typed = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== ' ' || b.searching());
    // A shortcut wins over the search by letters (CMP-menu-items-and-submenus §21).
    const action = typed ? () => { if (!b.shortcut(e.key)) b.search(e.key); } : Object.hasOwn(keys, e.key) ? keys[e.key] : undefined;
    if (!action) return;
    action();
    if (e.key === 'Tab') return; // The focus is on the trigger again and moves on from there.
    e.preventDefault();
    e.stopPropagation();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    menu: { icons: 'submenu' | 'check' };
  }
}
