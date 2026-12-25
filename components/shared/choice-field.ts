/** Common binding of segmented button and radio group: a choice that is part of a form. */
import { LitElement } from 'lit';
import type { ChoiceState } from './choice';
import { ChoiceElement } from './choice-element';

export abstract class ChoiceFieldElement<S extends ChoiceState = ChoiceState> extends ChoiceElement<S> {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  protected internals = this.attachInternals();

  updated() { this.internals.setFormValue(this.value); }
  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }
}
