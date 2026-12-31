/**
 * Binding of the icon button: properties, events, form and semantics. The installed design adds the
 * look; without one, the icon button renders headless.
 */
import { html, LitElement, type PropertyDeclarations } from 'lit';
import { IconButtonBehavior, type ButtonTone, type ButtonType } from './behavior';
import { ControlElement } from '../../shared/control-element';
import { iconButtonHeadless } from './frame';
import type { DesignIcon } from '../../shared/design';

/** The element itself is the button, so that aria attributes on it can refer to the page. */
export abstract class IconButtonElement extends ControlElement {
  static shadowRootOptions = LitElement.shadowRootOptions;
  protected static readonly component = 'icon-button';
  declare protected readonly designIcon: DesignIcon<'icon-button'>;
  protected static readonly defaults = { variant: 'standard' };
  static styles = iconButtonHeadless;
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    size: { reflect: true },
    type: {},
    tone: { reflect: true },
    toggle: { type: Boolean, reflect: true },
    pressed: { type: Boolean, reflect: true },
    hasPressedIcon: { state: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'standard' | 'filled' | 'tonal' | 'outlined';
  /** Only for designs with several sizes. */
  declare size: 'xs' | 's' | 'm' | 'l' | 'xl';
  declare type: ButtonType;
  /**
   * Colors the icon, and the container where the variant has one, in the tone
   * (DSGN-tones-by-meaning). A toggle takes none.
   */
  declare tone: ButtonTone | null;
  /**
   * The button is on or off: aria-pressed, and a click flips pressed and fires change
   * (CMP-toggles-and-filled-icon-buttons).
   */
  declare toggle: boolean;
  /** On, when toggle is set. Without toggle it means nothing. */
  declare pressed: boolean;
  declare hasPressedIcon: boolean;

  protected behavior = new IconButtonBehavior((reaction) => {
    if (reaction === 'change') this.changed();
    else if (reaction === 'submit') this.internals.form?.requestSubmit();
    else this.internals.form?.reset();
  });

  constructor() {
    super();
    this.size = 's';
    this.type = 'button';
    this.tone = null;
    this.toggle = false;
    this.pressed = false;
    this.hasPressedIcon = false;
    this.internals.role = 'button';
    this.addEventListener('click', (e) => {
      this.behavior.configure({ disabled: this.disabled, type: this.type, toggle: this.toggle, pressed: this.pressed });
      if (!this.behavior.activate()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    this.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) this.click();
    });
  }

  /** A page that keeps the state itself prevents change, and pressed stays as it was. */
  private changed() {
    this.pressed = this.behavior.state.pressed;
    const change = new Event('change', { bubbles: true, composed: true, cancelable: true });
    if (!this.dispatchEvent(change)) {
      this.behavior.revert();
      this.pressed = this.behavior.state.pressed;
    }
  }

  /**
   * The touch target, which a design may make larger than the container, and the container with the
   * icon: in its place the one of the slot pressed while the toggle is on, if there is one.
   */
  render() {
    const swap = this.toggle && this.pressed && this.hasPressedIcon;
    return html`<span part="target"></span><span part="container"><span part="icon"><slot ?hidden=${swap}></slot><slot name="pressed" ?hidden=${!swap} @slotchange=${this.onPressedIcon}></slot></span></span>`;
  }

  private onPressedIcon(e: Event) {
    this.hasPressedIcon = (e.target as HTMLSlotElement).assignedElements().length > 0;
  }

  updated() {
    super.updated();
    this.tabIndex = this.disabled ? -1 : 0;
    this.internals.ariaDisabled = String(this.disabled);
    this.internals.ariaPressed = this.toggle ? String(this.pressed) : null;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'icon-button': { defaults: 'variant' };
  }
}
