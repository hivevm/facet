/**
 * Common binding of the controls that take input, components/controls: part of a form, can be disabled. Controls that only show a value,
 * such as badge and progress, use FacetElement.
 */
import { LitElement, type PropertyDeclarations } from 'lit';
import { FacetElement } from './facet-element';
import { Texts } from './texts';

export abstract class ControlElement extends FacetElement {
  static formAssociated = true;
  /** The focus goes to the native control inside. A control that has the focus itself sets LitElement.shadowRootOptions. */
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    disabled: { type: Boolean, reflect: true },
  };
  /** Can not be used, and is not sent with the form. */
  declare disabled: boolean;

  constructor() {
    super();
    this.disabled = false;
  }
}

/** A control with a label, a supporting text and an error message, which can be required: text, number, date and time fields, select, … */
export abstract class FieldElement extends ControlElement {
  static properties: PropertyDeclarations = {
    label: {},
    supporting: {},
    error: {},
    required: { type: Boolean },
  };
  declare label: string;
  /** Shown below the field, in place of it the text of a problem. */
  declare supporting: string;
  /** Own error message, for example from the server. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  declare required: boolean;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);

  constructor() {
    super();
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.required = false;
  }
}
