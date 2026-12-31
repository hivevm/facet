/**
 * Binding of the tooltip: pointer, focus, description and the markup that carries them. The entry
 * of the installed design draws it; without one, it renders headless.
 */
import { html, type PropertyDeclarations } from 'lit';
import { TooltipBehavior } from './behavior';
import { FacetElement } from '../../shared/facet-element';
import { tooltipElementHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/** Surrounds the element it explains. */
export abstract class TooltipElement extends FacetElement {
  protected static readonly component = 'tooltip';
  declare protected readonly designIcon: DesignIcon<'tooltip'>;
  /** Without a design: the headless tooltip. An entry of the installed design replaces it. */
  static styles = tooltipElementHeadless;
  static properties: PropertyDeclarations = { text: {} };
  declare text: string;

  protected behavior = new TooltipBehavior(() => this.sync());
  /** Element whose description comes from here. */
  private described?: Element;
  private readonly onEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') this.behavior.dismiss(); };

  constructor() {
    super();
    this.text = '';
    // A finger cannot rest on an element without pressing it.
    this.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') this.behavior.enter(); });
    this.addEventListener('pointerleave', () => this.behavior.leave());
    this.addEventListener('pointerdown', () => this.behavior.dismiss());
    this.addEventListener('focusin', (e) => { if ((e.composedPath()[0] as Element).matches(':focus-visible')) this.behavior.focus(); });
    this.addEventListener('focusout', () => this.behavior.blur());
  }

  get open() { return this.behavior.state.open; }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.dismiss();
  }

  willUpdate() { this.behavior.configure({ text: this.text }); }
  updated() {
    super.updated();
    this.describe();
  }

  private sync() {
    const box = this.renderRoot?.querySelector<HTMLElement>('[part="tooltip"]');
    if (box && this.isConnected && this.open !== box.matches(':popover-open')) box.togglePopover(this.open);
    // Escape works wherever the focus is, a pointer does not move it.
    if (this.open) document.addEventListener('keydown', this.onEscape, true);
    else document.removeEventListener('keydown', this.onEscape, true);
  }

  render() {
    return html`<span part="anchor"><slot @slotchange=${() => this.describe()}></slot></span>
      <span part="tooltip" role="tooltip" popover="manual">${this.text}</span>`;
  }

  /** The text describes the element for screen readers, unless it only repeats the name. */
  private describe() {
    const anchor = this.renderRoot.querySelector('slot')!.assignedElements()[0];
    const repeats = !!anchor && (anchor.ariaLabel ?? anchor.textContent)?.trim() === this.text;
    const next = this.text && !repeats ? anchor : undefined;
    if (this.described !== next) this.described?.removeAttribute('aria-description');
    next?.setAttribute('aria-description', this.text);
    this.described = next;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    tooltip: { };
  }
}
