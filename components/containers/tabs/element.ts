/**
 * Binding of the tabs: adds the panels to the common part with segmented button and radio area. The
 * entry of the installed design draws it; without one, it renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { TabsBehavior } from './behavior';
import { ChoiceElement } from '../../shared/choice-element';
import { LayoutArea } from '../../shared/layout-area';
import type { AriaTarget } from '../../shared/aria';
import { tabsHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Reads its tabs from <option> children. The content of a tab has the value of the tab as its slot.
 */
export abstract class TabsElement extends ChoiceElement {
  protected static readonly component = 'tabs';
  declare protected readonly designIcon: DesignIcon<'tabs'>;
  /** Without a design: the headless tabs. An entry of the installed design replaces it. */
  static styles = tabsHeadless;
  static properties: PropertyDeclarations = { variant: { reflect: true }, layout: {} };
  /**
   * primary: for the main areas of a page. secondary: within such an area. A design may show both
   * the same way.
   */
  declare variant: 'primary' | 'secondary';
  /**
   * The layout that arranges each panel, such as "anchor" (CMP-layout-on-any-element). It has an
   * effect once the application has imported it, `@hivevm/facet/layout-<name>`.
   */
  declare layout: string;
  protected behavior = new TabsBehavior((reaction) => this.react(reaction));
  /** Only its own: a panel may contain a select. */
  protected readonly source = ':scope > option';
  protected readonly steps = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
  private shown = '';
  private readonly area = new LayoutArea(this, () => this.layout);

  constructor() {
    super();
    this.variant = 'primary';
    this.layout = '';
  }

  private hasPanel(value: string) { return [...this.children].some((el) => el.slot === value); }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="list"]'), named: !!this.label }];
  }

  render() {
    const { selected, entry, state } = this.behavior;
    return html`
      <div part="list" role="tablist" aria-label=${this.label || nothing}>
        ${state.options.map((option, i) => html`
          <button part=${i === selected ? 'tab selected' : 'tab'} id="tab-${i}" type="button" role="tab" aria-selected=${i === selected}
            aria-controls=${i === selected && this.hasPanel(option.value) ? `panel-${i}` : nothing}
            tabindex=${i === entry ? 0 : -1} ?disabled=${this.disabled || option.disabled}
            @click=${() => this.choose(i)} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>
            <span part="label">${option.label}</span>${i === selected ? html`<span part="indicator"></span>` : nothing}
          </button>`)}
      </div>
      ${state.options.map((option, i) => (this.hasPanel(option.value) ? html`
        <div part="panel" class=${this.area.className} id="panel-${i}" role="tabpanel" aria-labelledby="tab-${i}" tabindex="0" ?hidden=${i !== selected}>
          <slot name=${option.value}></slot></div>` : nothing))}`;
  }

  /** Brings a selected tab into view when not all of them fit. */
  updated() {
    super.updated();
    if (this.shown === this.value) return;
    this.shown = this.value;
    const list = this.renderRoot.querySelector<HTMLElement>('[part="list"]')!, tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!tab) return;
    const box = list.getBoundingClientRect(), { left, right } = tab.getBoundingClientRect();
    if (left < box.left) list.scrollLeft += left - box.left;
    else if (right > box.right) list.scrollLeft += right - box.right;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    tabs: { };
  }
}
