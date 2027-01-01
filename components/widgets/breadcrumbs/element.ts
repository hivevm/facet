/**
 * Binding of the breadcrumbs: parts, folding, events, ARIA and the markup that carries them. The
 * entry of the installed design draws it; without one, it renders headless. Icons of the design by
 * their meaning: separator between two parts, without one the text "/"; more on the button that
 * shows the folded parts. Option: moreSize, the size of that button where the design has several.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { BreadcrumbsBehavior, type Part } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { Texts } from '../../shared/texts';
import type { AriaTarget } from '../../shared/aria';
import { iconOr } from '../../shared/icon';
import { breadcrumbsHeadless } from './frame';
import type { DesignIcon, DesignOption } from '../../shared/design';

export interface BreadcrumbsActionDetail { value: string; index: number }
export type { Part };

/**
 * The parts of the path: the <a> and <option> children, in order
 * (CMP-entry-list-and-breadcrumbs).
 */
export function readParts(host: Element): Part[] {
  return [...host.children].flatMap((child): Part[] => {
    if (child instanceof HTMLOptionElement) return [{ label: child.label, value: child.value, href: null, target: '' }];
    if (child instanceof HTMLAnchorElement) {
      const href = child.getAttribute('href') ?? '';
      return [{ label: child.textContent?.trim() ?? '', value: href, href, target: child.target }];
    }
    return [];
  });
}

/**
 * A path from the root to the current place, a navigation with a list of its parts
 * (CMP-entry-list-and-breadcrumbs). Each part but the last goes back to it: an <a> child is a link,
 * an <option> child an action reported with the event action. The last part is the current one. A
 * path that does not fit its row folds the parts after the first into a menu.
 */
export abstract class BreadcrumbsElement extends FacetElement {
  protected static readonly component = 'breadcrumbs';
  declare protected readonly designIcon: DesignIcon<'breadcrumbs'>;
  declare protected readonly option: DesignOption<'breadcrumbs'>;
  /** Without a design: the headless breadcrumbs. An entry of the installed design replaces it. */
  static styles = breadcrumbsHeadless;
  static properties: PropertyDeclarations = { label: {} };
  /**
   * The name of the navigation. Without one, aria-label or aria-labelledby of the page, or
   * "Breadcrumbs".
   */
  declare label: string;

  protected behavior = new BreadcrumbsBehavior();
  protected texts = new Texts(this);
  private observer = new MutationObserver(() => this.read());
  private resize = new ResizeObserver(() => this.measure());
  private width = -1;
  /** All parts are shown once, to measure them, before the path folds. */
  private measuring = true;

  constructor() {
    super();
    this.label = '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, characterData: true, attributeFilter: ['value', 'label', 'href', 'target'] });
    this.resize.observe(this);
    this.read();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.resize.disconnect();
  }

  private read() {
    this.behavior.configure({ parts: readParts(this) });
    this.measuring = true;
    this.requestUpdate();
  }

  /** A design draws the parts in other sizes: the path folds anew. */
  protected designAdopted() {
    this.measuring = true;
  }

  /** Only when the width changed: the parts do not change the width of the element. */
  private measure() {
    if (this.clientWidth === this.width) return;
    this.width = this.clientWidth;
    this.measuring = true;
    this.requestUpdate();
  }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('nav'), named: !!this.label }];
  }

  /**
   * Reports a part, the browser follows a link unless the event is cancelled. Returns whether it is
   * to be followed.
   */
  private act(index: number): boolean {
    if (!this.behavior.actionable(index)) return false;
    const part = this.behavior.state.parts[index]!;
    return this.dispatchEvent(new CustomEvent<BreadcrumbsActionDetail>('action', {
      detail: { value: part.value, index }, bubbles: true, composed: true, cancelable: true,
    }));
  }

  private onClick(e: Event, index: number) {
    if (!this.act(index)) e.preventDefault();
  }

  /**
   * A folded part, chosen in the menu: the action of the menu stays inside, the part is reported, a
   * link is followed.
   */
  private onMenu(e: CustomEvent<{ value: string }>) {
    e.stopPropagation();
    const index = Number(e.detail.value), part = this.behavior.state.parts[index];
    if (!part || !this.act(index) || part.href === null) return;
    if (part.target && part.target !== '_self') window.open(part.href, part.target, 'noopener');
    else location.assign(part.href);
  }

  private link(part: Part, index: number) {
    const { current } = this.behavior;
    if (index === current) return html`<span part="part current" aria-current="page">${part.label}</span>`;
    return part.href !== null
      ? html`<a part="part" href=${part.href} target=${part.target || nothing} @click=${(e: Event) => this.onClick(e, index)}>${part.label}</a>`
      : html`<button part="part" type="button" @click=${(e: Event) => this.onClick(e, index)}>${part.label}</button>`;
  }

  private separate(index: number) {
    if (index === 0) return nothing;
    // The icon of the design, or the text of a design that has none, such as Carbon's slash.
    const icon = this.designIcon('separator');
    return html`<span part="separator" aria-hidden="true">${icon === nothing ? '/' : html`<svg viewBox="0 0 24 24">${icon}</svg>`}</span>`;
  }

  render() {
    const { parts } = this.behavior.state, folded = this.measuring ? [] : this.behavior.state.folded, m = this.texts.messages;
    const first = folded[0] ?? -1;
    return html`<nav aria-label=${this.label || m.breadcrumbs}><ol part="list" class=${this.measuring ? 'measuring' : nothing}>
      ${parts.map((part, i) => {
        if (i === first || (this.measuring && i === 1)) {
          const more = html`<li part="item more">${this.separate(1)}<h5-menu @action=${this.onMenu}>
            <h5-icon-button slot="trigger" size=${this.option('moreSize', '') || nothing} aria-label=${m.morePath}><svg viewBox="0 0 24 24" aria-hidden="true">${iconOr(this.designIcon('more'), '…')}</svg></h5-icon-button>
            ${folded.map((f) => html`<option value=${f}>${parts[f]!.label}</option>`)}</h5-menu></li>`;
          if (i === first) return more;
          return html`${more}<li part=${i === parts.length - 1 ? 'item last' : 'item'}>${this.separate(i)}${this.link(part, i)}</li>`;
        }
        if (folded.includes(i)) return nothing;
        return html`<li part=${i === parts.length - 1 ? 'item last' : 'item'}>${this.separate(i)}${this.link(part, i)}</li>`;
      })}</ol></nav>`;
  }

  updated() {
    super.updated();
    if (this.measuring) void this.fit();
  }

  /** A pass of measuring that a newer one has not overtaken. */
  private pass = 0;

  /**
   * Measures the parts as shown in full and folds them. The button with the folded parts is an
   * element of its own that draws itself after this one: its width counts only once it is drawn
   * (#51).
   */
  private async fit() {
    const pass = ++this.pass, list = this.renderRoot.querySelector<HTMLElement>('[part="list"]')!;
    const more = list.querySelector<HTMLElement>('[part~="more"]');
    const drawn = more ? [...more.querySelectorAll('*')].flatMap((e) => 'updateComplete' in e ? [(e as unknown as { updateComplete: Promise<unknown> }).updateComplete] : []) : [];
    await Promise.all(drawn);
    if (pass !== this.pass || !this.isConnected) return;
    const items = [...list.querySelectorAll<HTMLElement>('li:not([part~="more"])')], style = getComputedStyle(list);
    this.width = this.clientWidth;
    this.measuring = false;
    this.behavior.fold({ parts: items.map((li) => li.getBoundingClientRect().width), more: more?.getBoundingClientRect().width ?? 0, available: list.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) });
    this.requestUpdate();
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    breadcrumbs: { icons: 'separator' | 'more'; options: { moreSize: string } };
  }
}
