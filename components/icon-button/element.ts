/** Binding of the icon button: properties, events, form and semantics. A renderer adds the look. */
import { LitElement } from 'lit';
import { IconButtonBehavior, type ButtonType } from './behavior';

/** The element itself is the button, so that aria attributes on it can refer to the page. */
export abstract class IconButtonElement extends LitElement {
  static formAssociated = true;
  static properties = {
    variant: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    type: {},
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'standard' | 'filled' | 'tonal' | 'outlined';
  declare disabled: boolean;
  declare type: ButtonType;

  private internals = this.attachInternals();
  protected behavior = new IconButtonBehavior((reaction) => {
    if (reaction === 'submit') this.internals.form?.requestSubmit();
    else this.internals.form?.reset();
  });

  constructor(variant: IconButtonElement['variant']) {
    super();
    this.variant = variant;
    this.disabled = false;
    this.type = 'button';
    this.internals.role = 'button';
    this.addEventListener('click', (e) => {
      this.behavior.configure({ disabled: this.disabled, type: this.type });
      if (!this.behavior.activate()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    this.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) this.click();
    });
  }

  updated() {
    this.tabIndex = this.disabled ? -1 : 0;
    this.internals.ariaDisabled = String(this.disabled);
  }
}
