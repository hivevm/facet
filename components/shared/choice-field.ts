/**
 * Common binding of segmented button and radio area: a choice that is part of a form, like a
 * ControlElement (control-element.ts).
 */
import { LitElement } from 'lit';
import type { ChoiceState } from './choice';
import { ChoiceElement } from './choice-element';

export abstract class ChoiceFieldElement<S extends ChoiceState = ChoiceState> extends ChoiceElement<S> {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  protected formState() { this.submit(this.value); }
  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? ''); }
}
