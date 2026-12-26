/** Binding of the icon button: properties, events, form and semantics. A renderer adds the look. */
import { LitElement, type PropertyDeclarations } from 'lit';
import { IconButtonBehavior, type ButtonType } from './behavior';
import { ControlElement } from '../../shared/control-element';

/** The element itself is the button, so that aria attributes on it can refer to the page. */
export abstract class IconButtonElement extends ControlElement {
  static shadowRootOptions = LitElement.shadowRootOptions;
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    size: { reflect: true },
    type: {},
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'standard' | 'filled' | 'tonal' | 'outlined';
  /** Only for designs with several sizes. */
  declare size: 'xs' | 's' | 'm' | 'l' | 'xl';
  declare type: ButtonType;

  protected behavior = new IconButtonBehavior((reaction) => {
    if (reaction === 'submit') this.internals.form?.requestSubmit();
    else this.internals.form?.reset();
  });

  constructor(variant: IconButtonElement['variant']) {
    super();
    this.variant = variant;
    this.size = 's';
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
