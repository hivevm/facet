/**
 * Binding of the entry list: entries, groups, events, keyboard, ARIA and the markup that carries
 * them. The entry of the installed design draws each of the three elements; without one, they
 * render headless. Icon of the design by its meaning: chevron before the heading of a group that
 * folds, pointing down, turned when folded.
 */
import { LitElement, html, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import { EntryListBehavior, STEPS, depth, readCurrent, type CurrentToken } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { iconOr } from '../../shared/icon';
import { entryGroupHeadless, entryHeadless, entryListHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export interface EntryActionDetail { value: string }
export type { CurrentToken };

/** The tags of the parts, the same in every design. */
const ENTRY = 'h5-entry', GROUP = 'h5-entry-group';

const currentConverter = { fromAttribute: readCurrent, toAttribute: (v: boolean | CurrentToken) => v === true ? '' : v || null };

/**
 * A list of entries to open, such as workspaces or the headings of a document
 * (CMP-navigation-category): a list, not a listbox, as an entry is a place to go to, not a value to
 * choose. The entries are <h5-entry> children, in <h5-entry-group>s or not. Arrow down and up, Home
 * and End move between the entries, Tab also reaches the actions of each. When the page puts a new
 * entry in place of the one that had the focus, the focus goes to it.
 */
export abstract class EntryListElement extends FacetElement {
  protected static readonly component = 'entry-list';
  declare protected readonly designIcon: DesignIcon<'entry-list'>;
  /** Without a design: the headless list. An entry of the installed design replaces it. */
  static styles = entryListHeadless;
  static properties: PropertyDeclarations = { label: {} };
  /** The name of the list for screen readers. Or aria-label or aria-labelledby of the page. */
  declare label: string;

  protected behavior = new EntryListBehavior();
  private observer = new MutationObserver(() => this.keep());
  private outside = (e: Event) => { if (!e.composedPath().includes(this)) this.behavior.place = null; };

  constructor() {
    super();
    this.label = '';
    this.internals.role = 'list';
    this.addEventListener('keydown', (e) => this.onKey(e));
    this.addEventListener('focusin', (e) => this.onFocus(e));
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true });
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
  }

  /** The entries, in the order of the page, also those in groups. */
  get entries(): EntryElement[] { return [...this.querySelectorAll<EntryElement>(ENTRY)]; }

  /**
   * The places the arrow keys go to, in the order of the page: the heading of a group that folds,
   * and every entry not folded away.
   */
  private get stops(): (EntryElement | EntryGroupElement)[] {
    return [...this.querySelectorAll<EntryElement | EntryGroupElement>(`${ENTRY}, ${GROUP}`)].filter((e) => {
      if (e instanceof EntryGroupElement) return e.foldable;
      const group = e.closest<EntryGroupElement>(GROUP);
      return e instanceof EntryElement && !group?.folded;
    });
  }

  private onFocus(e: FocusEvent) {
    const entry = e.composedPath().find((n): n is EntryElement => n instanceof EntryElement);
    if (entry) this.behavior.place = { value: entry.value, index: this.entries.indexOf(entry) };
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
    if (!((part === 'main' && host instanceof EntryElement) || (part === 'heading' && host instanceof EntryGroupElement))) return;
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
 * An entry of the list. Its text is the title; slot tag: an <h5-tag> beside it, slot supporting: a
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
  /** The slots that have content: an empty line takes no room and is not read. */
  private filled = new Set<string>();

  constructor() {
    super();
    this.value = '';
    this.href = null;
    this.target = null;
    this.current = false;
    this.level = null;
    this.internals.role = 'listitem';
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
    return html`<div part=${this.current ? 'entry current' : 'entry'} style=${depth(this.level) ? `--h5-entry-level: ${depth(this.level)! - 1}` : nothing}><div part="body">
      ${this.href !== null
        ? html`<a part="main" href=${this.href} target=${this.target || nothing} aria-current=${current} aria-describedby=${description} @click=${this.onClick}>${content}</a>`
        : html`<button part="main" type="button" aria-current=${current} aria-describedby=${description} @click=${this.onClick}>${content}</button>`}
      ${line('supporting', 'supporting')}${line('figures', 'figures')}</div>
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
    label: {},
    foldable: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    holding: { state: true },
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

  private observer = new MutationObserver(() => this.watch());

  constructor() {
    super();
    this.label = '';
    this.foldable = false;
    this.open = false;
    this.holding = false;
    this.internals.role = 'listitem';
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['current'] });
    this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** Whether the entries are folded away. */
  get folded(): boolean { return this.foldable && !this.open; }

  /** The focus goes to the heading of a group that folds. */
  focus(options?: FocusOptions) {
    const heading = this.renderRoot.querySelector<HTMLElement>('button[part~="heading"]');
    if (heading) heading.focus(options);
    else super.focus(options);
  }

  private watch() {
    this.holding = [...this.querySelectorAll(ENTRY)].some((e) => (e as EntryElement).current);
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
    return html`<button part=${marked ? 'heading current' : 'heading'} id="heading" type="button" aria-expanded=${String(this.open)}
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
