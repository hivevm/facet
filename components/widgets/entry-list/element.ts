/**
 * Binding of the entry list: entries, groups, events, keyboard, ARIA and the markup that carries
 * them. The entry of the installed design draws each of the three elements; without one, they
 * render headless. Icon of the design by its meaning: chevron before the heading of a group that
 * folds, pointing down, turned when folded.
 */
import { LitElement, html, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import { EntryListBehavior, STEPS, depth, readCurrent, type CurrentToken, type Stop } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { iconOr } from '../../shared/icon';
import { entryGroupHeadless, entryHeadless, entryListHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export interface EntryActionDetail { value: string }
export type { CurrentToken };

/** The tags of the parts, the same in every design. */
const LIST = 'h5-entry-list', ENTRY = 'h5-entry', GROUP = 'h5-entry-group';

/** A number for each entry and group without a value or label, as the key of a stop. */
const PLACES = new WeakMap<Element, number>();
let placeCount = 0;

const currentConverter = { fromAttribute: readCurrent, toAttribute: (v: boolean | CurrentToken) => v === true ? '' : v || null };

/**
 * A list of entries to open, such as workspaces or the headings of a document
 * (CMP-entry-list-and-breadcrumbs): a list, not a listbox, as an entry is a place to go to, not a
 * value to choose. The entries are <h5-entry> children, in <h5-entry-group>s or not. Arrow down and
 * up, Home and End move between the entries, Tab also reaches the actions of each. With roving, the
 * list is one stop of Tab, at the entry focused last or the current one
 * (CMP-entry-list-and-breadcrumbs). When the page puts a new entry in place of the one that had the
 * focus, the focus goes to it.
 */
export abstract class EntryListElement extends FacetElement {
  protected static readonly component = 'entry-list';
  declare protected readonly designIcon: DesignIcon<'entry-list'>;
  /** Without a design: the headless list. An entry of the installed design replaces it. */
  static styles = entryListHeadless;
  static properties: PropertyDeclarations = { label: {}, roving: { type: Boolean, reflect: true } };
  /** The name of the list for screen readers. Or aria-label or aria-labelledby of the page. */
  declare label: string;
  /**
   * Whether the list is one stop of the Tab key: the entry focused last, else the current one, else
   * the first. The arrow keys move the stop; an entry marked current while the focus is outside the
   * list takes it (CMP-entry-list-and-breadcrumbs).
   */
  declare roving: boolean;

  protected behavior = new EntryListBehavior();
  private observer = new MutationObserver((records) => {
    if (records.some((m) => m.type === 'childList')) this.keep();
    this.requestRove();
  });
  /** With roving: the place that is the stop of the Tab key. */
  private stopAt: EntryElement | EntryGroupElement | null = null;
  private roveDue = false;
  private outside = (e: Event) => { if (!e.composedPath().includes(this)) this.behavior.place = null; };

  constructor() {
    super();
    this.label = '';
    this.roving = false;
    this.internals.role = 'list';
    this.addEventListener('keydown', (e) => this.onKey(e));
    this.addEventListener('focusin', (e) => this.onFocus(e));
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['current', 'value', 'label', 'open', 'foldable', 'hidden'] });
    this.requestRove();
    document.addEventListener('focusin', this.outside);
    document.addEventListener('pointerdown', this.outside);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    document.removeEventListener('focusin', this.outside);
    document.removeEventListener('pointerdown', this.outside);
  }

  willUpdate(changed: PropertyValues) {
    if (changed.has('label')) this.internals.ariaLabel = this.label || null;
    if (changed.has('roving')) this.requestRove();
  }

  /** The entries, in the order of the page, also those in groups, not those of a list inside. */
  get entries(): EntryElement[] { return [...this.querySelectorAll<EntryElement>(ENTRY)].filter((e) => this.owns(e)); }

  /** Whether an entry or group is of this list, not of a list inside it. */
  private owns(e: Element): boolean { return e.closest(LIST) === this; }

  /**
   * The places the arrow keys go to, in the order of the page: the heading of a group that folds,
   * and every entry not folded away.
   */
  private get stops(): (EntryElement | EntryGroupElement)[] {
    return [...this.querySelectorAll<EntryElement | EntryGroupElement>(`${ENTRY}, ${GROUP}`)].filter((e) => {
      if (!this.owns(e) || e.hidden) return false;
      if (e instanceof EntryGroupElement) return e.foldable;
      const group = e.closest<EntryGroupElement>(GROUP);
      return e instanceof EntryElement && !group?.folded;
    });
  }

  private onFocus(e: FocusEvent) {
    const entry = e.composedPath().find((n): n is EntryElement => n instanceof EntryElement);
    if (entry && !this.owns(entry)) return;
    if (entry) this.behavior.place = { value: entry.value, index: this.entries.indexOf(entry) };
    const place = entry ?? e.composedPath().find((n): n is EntryGroupElement => n instanceof EntryGroupElement);
    const stops = this.stops, index = place ? stops.indexOf(place) : -1;
    if (!this.roving || index < 0) return;
    this.behavior.stop = this.stopKey(place!);
    this.rove();
  }

  /**
   * For the entries and groups of the list, not for the page: choose the stop again once the
   * changes of this task are done, as entries are upgraded, added, removed, marked current, or
   * folded.
   */
  requestRove() {
    if (this.roveDue) return;
    this.roveDue = true;
    queueMicrotask(() => { this.roveDue = false; this.rove(); });
  }

  /**
   * The key of a place that stays when the page draws the list again: the value of an entry, the
   * label of a group. Without either, the element alone, which a new one drawn again is not.
   */
  private stopKey(place: EntryElement | EntryGroupElement): string {
    if (place instanceof EntryElement && place.value) return `entry ${place.value}`;
    if (place instanceof EntryGroupElement && place.label) return `group ${place.label}`;
    let id = PLACES.get(place);
    if (id === undefined) PLACES.set(place, id = ++placeCount);
    return `element ${id}`;
  }

  /**
   * With roving, one place is the stop of the Tab key and every other one is away
   * (CMP-entry-list-and-breadcrumbs). Its group folded, the heading takes the stop of an entry.
   */
  private rove() {
    // Only upgraded elements: a property set before the upgrade would hide the one of the class.
    const all = [...this.querySelectorAll(`${ENTRY}, ${GROUP}`)]
      .filter((p): p is EntryElement | EntryGroupElement => (p instanceof EntryElement || p instanceof EntryGroupElement) && this.owns(p));
    if (!this.roving) {
      this.stopAt = null;
      for (const place of all) place.away = false;
      return;
    }
    const stops = this.stops, group = this.stopAt?.closest<EntryGroupElement>(GROUP);
    if (this.stopAt instanceof EntryElement && group?.folded && stops.includes(group)) this.behavior.stop = this.stopKey(group);
    const places: Stop[] = stops.map((p) => ({ key: this.stopKey(p), current: p instanceof EntryElement ? !!p.current : p.folded && p.holds }));
    const current = this.entries.find((e) => e.current);
    const key = current ? this.stopKey(current) : null;
    this.stopAt = stops[this.behavior.rove(places, key, this.matches(':focus-within'))] ?? null;
    for (const place of all) place.away = place !== this.stopAt;
  }

  /**
   * Only on an entry itself or the heading of a group: on the actions of an entry the arrow keys
   * stay theirs.
   */
  private onKey(e: KeyboardEvent) {
    if (!Object.hasOwn(STEPS, e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const from = e.composedPath()[0];
    if (!(from instanceof HTMLElement)) return;
    const part = from.getAttribute('part')?.split(' ')[0], host = (from.getRootNode() as ShadowRoot).host;
    if (!((part === 'main' && host instanceof EntryElement) || (part === 'heading' && host instanceof EntryGroupElement)) || !this.owns(host)) return;
    const stops = this.stops, next = this.behavior.move(e.key, stops.indexOf(host), stops.length);
    if (next < 0) return;
    e.preventDefault();
    stops[next]!.focus();
  }

  /**
   * The entry with the focus is gone: the focus goes to the one in its place, if it was not taken
   * elsewhere. A new entry has its main part once it rendered.
   */
  private async keep() {
    const free = () => !document.activeElement || document.activeElement === document.body;
    if (!this.behavior.place || !free()) return;
    const entries = this.entries, index = this.behavior.restore(entries.map((e) => e.value)), entry = entries[index];
    if (!entry) return;
    await entry.updateComplete;
    if (free() && entry.isConnected) entry.focus();
  }

  render() { return html`<slot></slot>`; }
}

/**
 * An entry of the list. Its text is the title; slot icon: an icon before the lines, not read
 * (CMP-entry-list-and-breadcrumbs); slot tag: an <h5-tag> beside the title, slot supporting: a
 * second line, slot figures: a line of figures, slot actions: buttons at its end, reached apart
 * from the entry. With href it is a link, otherwise a button; either fires action, which a link
 * follows unless it is cancelled.
 */
export abstract class EntryElement extends FacetElement {
  protected static readonly component = 'entry';
  declare protected readonly designIcon: DesignIcon<'entry'>;
  /** Without a design: the headless entry. An entry of the installed design replaces it. */
  static styles = entryHeadless;
  /** The focus of the element goes to its main part, also by a click beside it. */
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    value: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    current: { reflect: true, converter: currentConverter },
    level: { type: Number, reflect: true },
    away: { state: true },
  };
  /**
   * Reported with action. Also the entry that gets the focus when the page draws the list again.
   */
  declare value: string;
  declare href: string | null;
  declare target: string | null;
  /**
   * The entry that is shown, marked as current. One at a time, set by the page. A token of
   * aria-current says what kind of current it is, such as location for the heading in view of a
   * document.
   */
  declare current: boolean | CurrentToken;
  /**
   * The level of the entry, 1 to 6, as of a heading in a document: set in by the step of the design
   * and read as its level (#53).
   */
  declare level: number | null;
  /**
   * Set by a list with roving: the entry is not the stop of the Tab key, so neither its link or
   * button nor its actions are (CMP-entry-list-and-breadcrumbs).
   */
  declare away: boolean;
  /** The slots that have content: an empty line takes no room and is not read. */
  private filled = new Set<string>();

  constructor() {
    super();
    this.value = '';
    this.href = null;
    this.target = null;
    this.current = false;
    this.level = null;
    this.away = false;
    this.internals.role = 'listitem';
  }

  connectedCallback() {
    super.connectedCallback();
    this.closest<EntryListElement>(LIST)?.requestRove?.();
  }

  updated(changed: PropertyValues) {
    super.updated(changed);
    // A shadow host with a negative tabindex leaves its shadow tree and what it slots out of the
    // order of Tab: the link or button and the actions, whatever tabindex the actions set.
    if (!changed.has('away')) return;
    if (this.away) this.setAttribute('tabindex', '-1');
    else if (changed.get('away')) this.removeAttribute('tabindex');
  }

  willUpdate(changed: PropertyValues) {
    if (changed.has('level')) {
      const level = depth(this.level);
      this.internals.ariaLevel = level === null ? null : String(level);
    }
  }

  private onSlot(e: Event) {
    const slot = e.target as HTMLSlotElement, had = this.filled.has(slot.name);
    const has = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent!.trim());
    if (has === had) return;
    if (has) this.filled.add(slot.name);
    else this.filled.delete(slot.name);
    this.requestUpdate();
  }

  private onClick(e: Event) {
    const go = this.dispatchEvent(new CustomEvent<EntryActionDetail>('action', { detail: { value: this.value }, bubbles: true, composed: true, cancelable: true }));
    if (!go) e.preventDefault();
  }

  render() {
    const line = (name: string, part: string) => html`<span part=${part} id=${part} ?hidden=${!this.filled.has(name)}><slot name=${name} @slotchange=${this.onSlot}></slot></span>`;
    // Only the title and the tag are inside the link or button, its name: the name holds what it
    // shows (WCAG 2.5.3).
    const content = html`<span part="title"><slot @slotchange=${this.onSlot}></slot></span>${line('tag', 'tag')}`;
    const description = ['supporting', 'figures'].filter((s) => this.filled.has(s)).join(' ') || nothing;
    const current = this.current === true ? (this.href !== null ? 'page' : 'true') : this.current || nothing;
    // The icon is not read: the title and the tag name the entry (CMP-entry-list-and-breadcrumbs).
    return html`<div part=${this.current ? 'entry current' : 'entry'} style=${depth(this.level) ? `--h5-entry-level: ${depth(this.level)! - 1}` : nothing}><div part="body">
      <span part="icon" aria-hidden="true" ?hidden=${!this.filled.has('icon')}><slot name="icon" @slotchange=${this.onSlot}></slot></span><div class="lines">
      ${this.href !== null
        ? html`<a part="main" href=${this.href} target=${this.target || nothing} aria-current=${current} aria-describedby=${description} @click=${this.onClick}>${content}</a>`
        : html`<button part="main" type="button" aria-current=${current} aria-describedby=${description} @click=${this.onClick}>${content}</button>`}
      ${line('supporting', 'supporting')}${line('figures', 'figures')}</div></div>
      <span part="actions" ?hidden=${!this.filled.has('actions')}><slot name="actions" @slotchange=${this.onSlot}></slot></span></div>`;
  }
}

/**
 * A group of entries under a heading, a list of its own named by it. Slot count: a short text
 * beside the heading, as "2/3 running". With foldable, the heading is a button that folds and
 * unfolds the group (#52); open says whether it is unfolded, as of <details>, and the event toggle
 * reports a change by the user. Folded, a group that holds the current entry is marked as current
 * itself.
 */
export abstract class EntryGroupElement extends FacetElement {
  protected static readonly component = 'entry-group';
  declare protected readonly designIcon: DesignIcon<'entry-group'>;
  /** Without a design: the headless group. An entry of the installed design replaces it. */
  static styles = entryGroupHeadless;
  static properties: PropertyDeclarations = {
    label: { reflect: true },
    foldable: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    holding: { state: true },
    away: { state: true },
  };
  /** The heading of the group, which also names it. */
  declare label: string;
  /** Whether the heading folds and unfolds the group. */
  declare foldable: boolean;
  /**
   * Whether a group that folds is unfolded. Set by the page, as it remembers it, and by the
   * heading.
   */
  declare open: boolean;
  /** Whether an entry of the group is the current one. */
  declare protected holding: boolean;
  /**
   * Set by a list with roving: the heading is not the stop of the Tab key
   * (CMP-entry-list-and-breadcrumbs).
   */
  declare away: boolean;

  private observer = new MutationObserver(() => this.watch());

  constructor() {
    super();
    this.label = '';
    this.foldable = false;
    this.open = false;
    this.holding = false;
    this.away = false;
    this.internals.role = 'listitem';
  }

  connectedCallback() {
    super.connectedCallback();
    this.closest<EntryListElement>(LIST)?.requestRove?.();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['current'] });
    this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** Whether the entries are folded away. */
  get folded(): boolean { return this.foldable && !this.open; }

  /** Whether an entry of the group is the current one. */
  get holds(): boolean { return [...this.querySelectorAll<EntryElement>(ENTRY)].some((e) => e.current); }

  /** The focus goes to the heading of a group that folds. */
  focus(options?: FocusOptions) {
    const heading = this.renderRoot.querySelector<HTMLElement>('button[part~="heading"]');
    if (heading) heading.focus(options);
    else super.focus(options);
  }

  private watch() {
    this.holding = this.holds;
  }

  private onToggle() {
    this.open = !this.open;
    this.emit('toggle');
  }

  updated(changed: PropertyValues) {
    super.updated(changed);
    // Folded while the focus was on one of its entries: the focus goes to the heading, not to the
    // page.
    if ((changed.has('open') || changed.has('foldable')) && this.folded && this.contains(document.activeElement)) this.focus();
  }

  render() {
    const count = html`<span part="count"><slot name="count"></slot></span>`;
    if (!this.foldable) {
      return html`<div part="heading" id="heading"><span part="label" id="label">${this.label}</span>${count}</div>
        <div part="entries" role="list" aria-labelledby="label"><slot></slot></div>`;
    }
    const marked = this.folded && this.holding;
    return html`<button part=${marked ? 'heading current' : 'heading'} id="heading" type="button" tabindex=${this.away ? '-1' : nothing} aria-expanded=${String(this.open)}
        aria-controls="entries" aria-current=${marked ? 'true' : nothing} @click=${this.onToggle}>
        <svg part="chevron" viewBox="0 0 24 24" aria-hidden="true">${iconOr(this.designIcon('chevron'), '▾')}</svg><span part="label" id="label">${this.label}</span>${count}</button>
      <div part="entries" id="entries" role="list" aria-labelledby="label" ?hidden=${this.folded}><slot></slot></div>`;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'entry-list': { };
    entry: { };
    'entry-group': { icons: 'chevron' };
  }
}
