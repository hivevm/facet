/**
 * Common binding of the pickers, components/pickers (ADR 011): they show the values of one kind and let choose one of them,
 * on their own in a page or in the field that opens them. Not part of a form: the field is.
 */
import type { PropertyDeclarations } from 'lit';
import { FacetElement } from './facet-element';
import { Texts } from './texts';

export abstract class PickerElement extends FacetElement {
  static properties: PropertyDeclarations = {
    value: {},
    min: {},
    max: {},
    locale: {},
    disabled: { type: Boolean, reflect: true },
  };
  /** The chosen value, in the format of its kind. Empty: none. */
  declare value: string;
  /** Limits, for pickers of values that have an order, such as days and times. */
  declare min: string;
  declare max: string;
  /** Decides how values are written. Without it: the language of the page. */
  declare locale: string;
  declare disabled: boolean;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);

  constructor() {
    super();
    this.value = '';
    this.min = '';
    this.max = '';
    this.locale = '';
    this.disabled = false;
  }
}
