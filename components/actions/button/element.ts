/**
 * Binding of the button: properties, events, form and semantics. The installed design adds the
 * look; without one, the button renders headless.
 */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { ButtonBehavior, type ButtonTone, type ButtonType } from './behavior';
import { ControlElement } from '../../shared/control-element';
import { buttonHeadless } from './frame';
import type { AriaTarget } from '../../shared/aria';
import type { DesignIcon } from '../../shared/design';

export type ButtonVariant = 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text';

export abstract class ButtonElement extends ControlElement {
  protected static readonly component = 'button';
  declare protected readonly designIcon: DesignIcon<'button'>;
  protected static readonly defaults = { variant: 'filled' };
  static styles = buttonHeadless;
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    size: { reflect: true },
    type: {},
    tone: { reflect: true },
    toggle: { type: Boolean, reflect: true },
    pressed: { type: Boolean, reflect: true },
    hasIcon: { state: true },
    accessibleLabel: { attribute: 'aria-label' },
    popup: { attribute: 'aria-haspopup' },
    expanded: { attribute: 'aria-expanded' },
    description: { attribute: 'aria-description' },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: ButtonVariant;
  /** Only for designs with several sizes. */
  declare size: 'xs' | 's' | 'm' | 'l' | 'xl';
  declare type: ButtonType;
  /** Colors what the variant colors in the tone. A toggle takes none. */
  declare tone: ButtonTone | null;
  /**
   * The button is on or off: aria-pressed, and a click flips pressed and fires change
   * (CMP-toggles-and-filled-icon-buttons).
   */
  declare toggle: boolean;
  /** On, when toggle is set. Without toggle it means nothing. */
  declare pressed: boolean;
  declare hasIcon: boolean;
  /** Names the button instead of its text. Passed on, because the focus is on the button inside. */
  declare accessibleLabel: string | null;
  /** Set by a menu that the button opens. Passed on, because the focus is on the button inside. */
  declare popup: string | null;
  declare expanded: string | null;
  /** Set by a tooltip, passed on for the same reason. */
  declare description: string | null;

  protected behavior = new ButtonBehavior((reaction) => {
    if (reaction === 'change') this.changed();
    else if (reaction === 'submit') this.internals.form?.requestSubmit();
    else if (reaction === 'reset') this.internals.form?.reset();
  });

  constructor() {
    super();
    this.size = 's';
    this.type = 'button';
    this.tone = null;
    this.toggle = false;
    this.pressed = false;
    this.hasIcon = false;
    this.addEventListener('click', (e) => {
      this.behavior.configure({ disabled: this.disabled, type: this.type, toggle: this.toggle, pressed: this.pressed });
      if (!this.behavior.activate()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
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

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('button'), named: false }];
  }

  render() {
    return html`
      <button part="button" type="button" ?disabled=${this.disabled} aria-label=${this.accessibleLabel ?? nothing}
        aria-haspopup=${this.popup ?? nothing} aria-expanded=${this.expanded ?? nothing} aria-pressed=${this.toggle ? String(this.pressed) : nothing}
        aria-description=${this.description ?? nothing}>
        <span part="icon" ?hidden=${!this.hasIcon}><slot name="icon" @slotchange=${this.onIcon}></slot></span>
        <span part="label"><slot></slot></span>
      </button>`;
  }

  private onIcon(e: Event) {
    this.hasIcon = (e.target as HTMLSlotElement).assignedElements().length > 0;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    button: { defaults: 'variant' };
  }
}
