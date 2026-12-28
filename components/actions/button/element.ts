/** Binding of the button: properties, events, form and semantics. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations } from 'lit';
import { ButtonBehavior, type ButtonType } from './behavior';
import { ControlElement } from '../../shared/control-element';
import type { AriaTarget } from '../../shared/aria';

export type ButtonVariant = 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text';

export abstract class ButtonElement extends ControlElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    size: { reflect: true },
    type: {},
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
  declare hasIcon: boolean;
  /** Names the button instead of its text. Passed on, because the focus is on the button inside. */
  declare accessibleLabel: string | null;
  /** Set by a menu that the button opens. Passed on, because the focus is on the button inside. */
  declare popup: string | null;
  declare expanded: string | null;
  /** Set by a tooltip, passed on for the same reason. */
  declare description: string | null;

  protected behavior = new ButtonBehavior((reaction) => {
    if (reaction === 'submit') this.internals.form?.requestSubmit();
    else if (reaction === 'reset') this.internals.form?.reset();
  });

  constructor(variant: ButtonElement['variant']) {
    super();
    this.variant = variant;
    this.size = 's';
    this.type = 'button';
    this.hasIcon = false;
    this.addEventListener('click', (e) => {
      this.behavior.configure({ disabled: this.disabled, type: this.type });
      if (!this.behavior.activate()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }

  protected ariaTargets(): AriaTarget[] {
    return [{ control: this.renderRoot.querySelector<HTMLElement>('button'), named: false }];
  }

  render() {
    return html`
      <button part="button" type="button" ?disabled=${this.disabled} aria-label=${this.accessibleLabel ?? nothing}
        aria-haspopup=${this.popup ?? nothing} aria-expanded=${this.expanded ?? nothing}
        aria-description=${this.description ?? nothing}>
        <span part="icon" ?hidden=${!this.hasIcon}><slot name="icon" @slotchange=${this.onIcon}></slot></span>
        <span part="label"><slot></slot></span>
      </button>`;
  }

  private onIcon(e: Event) {
    this.hasIcon = (e.target as HTMLSlotElement).assignedElements().length > 0;
  }
}
