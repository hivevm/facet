/**
 * Binding of the chip: properties, events, form, focus, ARIA and the markup that carries them. The
 * entry of the installed design draws it, with its icons `selected`, instead of the own icon while
 * selected, and `remove`, on the button that removes the chip, in a box of 24 × 24; without one, it
 * renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { ChipBehavior } from './behavior';
import { Texts } from '../../shared/texts';
import { ControlElement } from '../../shared/control-element';
import { TooltipView } from '../../widgets/tooltip/view';
import { chipHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

export abstract class ChipElement extends ControlElement {
  protected static readonly component = 'chip';
  declare protected readonly designIcon: DesignIcon<'chip'>;
  /** Without a design: the headless chip. An entry of the installed design replaces it. */
  static styles = chipHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    selectable: { type: Boolean },
    selected: { type: Boolean, reflect: true },
    removable: { type: Boolean },
    value: {},
    hasIcon: { state: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'outlined' | 'elevated';
  declare selectable: boolean;
  declare selected: boolean;
  declare removable: boolean;
  /** Sent with the form while it is selected. */
  declare value: string;
  declare hasIcon: boolean;

  /** Chip that gets the focus when this one is removed. */
  private heir?: HTMLElement | null;
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  /** The tooltip of the button that removes the chip (ARCH-views-render-into-host). */
  protected tooltip = new TooltipView(this);
  protected behavior = new ChipBehavior((reaction) => {
    this.selected = this.behavior.state.checked;
    this.emit(reaction);
  });

  constructor() {
    super();
    this.selectable = false;
    this.selected = false;
    this.removable = false;
    this.value = 'on';
    this.hasIcon = false;
    this.addEventListener('keydown', (e) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      this.push();
      this.onRemove(e);
    });
  }

  private push() {
    const { selected: checked, disabled, selectable, removable } = this;
    this.behavior.configure({ checked, disabled, selectable, removable });
  }

  willUpdate() { this.push(); }
  protected formState() { this.submit(this.selectable && this.selected ? this.value : null); }
  formResetCallback() { this.selected = this.initial; }
  /** The attribute follows the property, so the initial value is kept separately. */
  private initial = false;
  protected firstUpdated() { this.initial = this.selected; }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.heir?.isConnected && document.activeElement === document.body) this.heir.focus();
    this.heir = undefined;
  }

  render() {
    const { pressable } = this.behavior, selected = this.selectable && this.selected, remove = this.texts.messages.remove(this.textContent!.trim());
    const content = html`
      ${selected ? html`<svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('selected')}</svg>` : nothing}
      <span part="icon" ?hidden=${selected || !this.hasIcon}><slot name="icon" @slotchange=${this.onIcon}></slot></span>
      <span part="label"><slot @slotchange=${() => this.requestUpdate()}></slot></span>`;
    return html`<div part="container" class="${selected ? 'selected' : ''} ${selected || this.hasIcon ? 'with-icon' : ''} ${this.removable ? 'removable' : ''}">
      ${pressable ? html`<button part="action" type="button" ?disabled=${this.disabled} aria-pressed=${this.selectable ? String(selected) : nothing}
        @click=${this.onPress}>${content}</button>` : html`<span part="action">${content}</span>`}
      ${this.removable ? html`<button part="remove" type="button" ?disabled=${this.disabled} aria-label=${remove} data-tooltip=${remove} @click=${this.onRemove}>
        <svg viewBox="0 0 24 24" aria-hidden="true">${this.designIcon('remove')}</svg></button>` : nothing}
    </div>${this.removable ? this.tooltip.render() : nothing}`;
  }

  private onPress(e: Event) {
    this.push();
    if (!this.behavior.press()) e.stopPropagation();
  }

  /**
   * Not a click on the chip. The focus goes on to the next chip, otherwise it would be lost with
   * this one.
   */
  private onRemove(e: Event) {
    e.stopPropagation();
    if (this.matches(':focus-within')) {
      const near = [this.nextElementSibling, this.previousElementSibling].find((el) => el?.localName === this.localName);
      this.heir = near as HTMLElement | undefined;
    }
    this.behavior.remove();
  }

  private onIcon(e: Event) { this.hasIcon = (e.target as HTMLSlotElement).assignedElements().length > 0; }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    chip: { defaults: 'variant'; icons: 'selected' | 'remove' };
  }
}
