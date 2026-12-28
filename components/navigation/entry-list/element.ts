/** Binding of the entry list: entries, groups, events, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import { EntryListBehavior, STEPS } from './behavior';
import { FacetElement } from '../../shared/facet-element';

export interface EntryActionDetail { value: string }

/** The tags of the parts, the same in every design. */
const ENTRY = 'h5-entry';

/**
 * A list of entries to open, such as workspaces or the headings of a document (ADR 036): a list, not a listbox, as an entry is a
 * place to go to, not a value to choose. The entries are <h5-entry> children, in <h5-entry-group>s or not. Arrow down and up,
 * Home and End move between the entries, Tab also reaches the actions of each. When the page puts a new entry in place of the one
 * that had the focus, the focus goes to it.
 */
export abstract class EntryListElement extends FacetElement {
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

  private onFocus(e: FocusEvent) {
    const entry = e.composedPath().find((n): n is EntryElement => n instanceof EntryElement);
    if (entry) this.behavior.place = { value: entry.value, index: this.entries.indexOf(entry) };
  }

  /** Only on the entry itself: on its actions the arrow keys stay theirs. */
  private onKey(e: KeyboardEvent) {
    if (!Object.hasOwn(STEPS, e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const from = e.composedPath()[0];
    const entry = e.composedPath().find((n): n is EntryElement => n instanceof EntryElement);
    if (!entry || !(from instanceof HTMLElement) || from.getAttribute('part') !== 'main') return;
    const entries = this.entries, next = this.behavior.move(e.key, entries.indexOf(entry), entries.length);
    if (next < 0) return;
    e.preventDefault();
    entries[next]!.focus();
  }

  /**
   * The entry with the focus is gone: the focus goes to the one in its place, if it was not taken elsewhere. A new entry has its main
   * part once it rendered.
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
 * An entry of the list. Its text is the title; slot tag: an <h5-tag> beside it, slot supporting: a second line, slot figures: a line
 * of figures, slot actions: buttons at its end, reached apart from the entry. With href it is a link, otherwise a button; either fires
 * action, which a link follows unless it is cancelled.
 */
export abstract class EntryElement extends FacetElement {
  /** The focus of the element goes to its main part, also by a click beside it. */
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    value: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    current: { type: Boolean, reflect: true },
  };
  /** Reported with action. Also the entry that gets the focus when the page draws the list again. */
  declare value: string;
  declare href: string | null;
  declare target: string | null;
  /** The entry that is shown, marked as current. One at a time, set by the page. */
  declare current: boolean;
  /** The slots that have content: an empty line takes no room and is not read. */
  private filled = new Set<string>();

  constructor() {
    super();
    this.value = '';
    this.href = null;
    this.target = null;
    this.current = false;
    this.internals.role = 'listitem';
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
    // Only the title and the tag are inside the link or button, its name: the name holds what it shows (WCAG 2.5.3).
    const content = html`<span part="title"><slot @slotchange=${this.onSlot}></slot></span>${line('tag', 'tag')}`;
    const description = ['supporting', 'figures'].filter((s) => this.filled.has(s)).join(' ') || nothing;
    const current = this.current ? (this.href !== null ? 'page' : 'true') : nothing;
    return html`<div part=${this.current ? 'entry current' : 'entry'}><div part="body">
      ${this.href !== null
        ? html`<a part="main" href=${this.href} target=${this.target || nothing} aria-current=${current} aria-describedby=${description} @click=${this.onClick}>${content}</a>`
        : html`<button part="main" type="button" aria-current=${current} aria-describedby=${description} @click=${this.onClick}>${content}</button>`}
      ${line('supporting', 'supporting')}${line('figures', 'figures')}</div>
      <span part="actions" ?hidden=${!this.filled.has('actions')}><slot name="actions" @slotchange=${this.onSlot}></slot></span></div>`;
  }
}

/** A group of entries under a heading, a list of its own named by it. */
export abstract class EntryGroupElement extends FacetElement {
  static properties: PropertyDeclarations = { label: {} };
  /** The heading of the group, which also names it. */
  declare label: string;

  constructor() {
    super();
    this.label = '';
    this.internals.role = 'listitem';
  }

  render() {
    return html`<div part="heading" id="heading">${this.label}</div><div part="entries" role="list" aria-labelledby="heading"><slot></slot></div>`;
  }
}
