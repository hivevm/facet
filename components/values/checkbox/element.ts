/**
 * Binding of the checkbox: adds indeterminate and required to the common part with the switch. A
 * renderer adds the look.
 */
import type { PropertyDeclarations } from 'lit';
import { CheckboxBehavior } from './behavior';
import { ToggleElement } from '../../shared/toggle-element';
import { Texts } from '../../shared/texts';

export abstract class CheckboxElement extends ToggleElement {
  static properties: PropertyDeclarations = {
    indeterminate: { type: Boolean },
    required: { type: Boolean },
  };
  declare indeterminate: boolean;
  declare required: boolean;
  protected behavior = new CheckboxBehavior((reaction) => this.react(reaction));
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);

  constructor() {
    super('checkbox');
    this.indeterminate = false;
    this.required = false;
    this.addEventListener('blur', () => { this.behavior.commit(); this.requestUpdate(); });
  }

  protected push() {
    this.behavior.configure({
      checked: this.checked, disabled: this.disabled, indeterminate: this.indeterminate, required: this.required,
    });
  }
  protected pull() {
    super.pull();
    this.indeterminate = this.behavior.state.indeterminate;
  }

  updated() {
    super.updated();
    if (this.indeterminate) this.internals.ariaChecked = 'mixed';
    this.internals.ariaRequired = String(this.required);
    this.internals.ariaInvalid = String(!!this.behavior.state.error);
  }

  protected formState() {
    super.formState();
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), null, { valueMissing: true });
  }
}
