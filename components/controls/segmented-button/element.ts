/**
 * Binding of the segmented button: the markup, everything else comes from the common part with the
 * radio area. The entry of the installed design draws it; without one, it renders headless.
 */
import { html, nothing } from 'lit';
import { SegmentedButtonBehavior } from './behavior';
import { ChoiceFieldElement } from '../../shared/choice-field';
import type { AriaTarget } from '../../shared/aria';
import { TooltipView } from '../../widgets/tooltip/view';
import { segmentedButtonHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/**
 * Reads its segments from <option> children. The label is the name for screen readers, it is not
 * visible. The elements inside an <option> are the icon of its segment, as in the menu
 * (CMP-menu-items-and-submenus). An <option> with an icon and no text of its own shows the icon
 * alone: its label attribute names it and is its tooltip, a tooltip of facet on pointing and on
 * keyboard focus (CMP-segment-icons and ARCH-views-render-into-host).
 */
export abstract class SegmentedButtonElement extends ChoiceFieldElement {
  protected static readonly component = 'segmented-button';
  declare protected readonly designIcon: DesignIcon<'segmented-button'>;
  /**
   * Without a design: the headless segmented button. An entry of the installed design replaces it.
   */
  static styles = segmentedButtonHeadless;
  protected behavior = new SegmentedButtonBehavior((reaction) => this.react(reaction));
  /**
   * Copies of the icons, by the <option> they were read from and its markup, so that a render does
   * not replace them.
   */
  private copies = new WeakMap<Element, { markup: string; nodes: Node[] }>();
  /** The tooltip of the segments with an icon alone. */
  protected tooltip = new TooltipView(this);

  /**
   * In front of the label of the selected segment: the icon `check` of the design, which a design
   * without a check mark hides. Empty headless.
   */
  protected mark() { return html`<svg part="check" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('check')}</svg>`; }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('[part="group"]'), named: !!this.label }];
  }

  /**
   * The icon of a segment: copies of the elements in its <option>, and whether it stands alone,
   * without a text of the option's own.
   */
  private icon(source: HTMLOptionElement | undefined): { nodes: Node[]; alone: boolean } {
    if (!source) return { nodes: [], alone: false };
    let copy = this.copies.get(source);
    if (copy?.markup !== source.innerHTML) this.copies.set(source, copy = { markup: source.innerHTML, nodes: [...source.children].map((c) => c.cloneNode(true)) });
    const text = [...source.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
    return { nodes: copy.nodes, alone: copy.nodes.length > 0 && !text };
  }

  render() {
    const { selected, entry, state } = this.behavior, sources = [...this.querySelectorAll<HTMLOptionElement>(this.source)];
    return html`<div part="group" role="radiogroup" aria-label=${this.label || nothing} aria-disabled=${this.disabled}>
      ${state.options.map((option, i) => {
        const { nodes, alone } = this.icon(sources[i]);
        return html`
        <button part=${i === selected ? 'segment selected' : 'segment'} class=${alone ? 'icon-only' : ''} type="button" role="radio" aria-checked=${i === selected}
          aria-label=${alone ? option.label : nothing} data-tooltip=${alone ? option.label : nothing}
          tabindex=${i === entry ? 0 : -1} ?disabled=${this.disabled || option.disabled}
          @click=${() => this.choose(i)} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>
          ${i === selected ? this.mark() : nothing}
          ${nodes.length ? html`<span part="icon" aria-hidden="true">${nodes}</span>` : nothing}
          ${alone ? nothing : html`<span part="label">${option.label}</span>`}
        </button>`;
      })}
    </div>${this.tooltip.render()}`;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'segmented-button': { icons: 'check' };
  }
}
