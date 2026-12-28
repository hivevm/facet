/**
 * Common binding of the controls that take input, components/actions, components/values and the
 * chip: part of a form, can be disabled. Controls that only show a value, such as badge and
 * progress, use FacetElement.
 */
import { html, LitElement, type PropertyDeclarations } from 'lit';
import type { Problem } from './problem';
import { FacetElement } from './facet-element';
import { Texts } from './texts';
import { TooltipView } from '../others/tooltip/view';

export abstract class ControlElement extends FacetElement {
  static formAssociated = true;
  /**
   * The focus goes to the native control inside. A control that has the focus itself sets
   * LitElement.shadowRootOptions.
   */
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

/**
 * A control with a label, a supporting text and an error message, which can be required: text,
 * number, date and time fields, select, …
 */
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
  /**
   * Own error message, for example from the server. Shown immediately, makes the field invalid
   * until it is cleared.
   */
  declare error: string;
  declare required: boolean;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  /**
   * The tooltip of the buttons beside the input that show an icon alone
   * (ARCH-views-render-into-host): rendered with them, see trailing in field-parts.ts.
   */
  protected tooltip = new TooltipView(this);

  constructor() {
    super();
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.required = false;
  }

  /**
   * The text of the label: with a star when required, nothing without a label, so that its part
   * stays :empty (ACC-names-from-page).
   */
  protected get labelContent() { return this.label && this.required ? `${this.label} *` : this.label; }

  /**
   * Supporting text, or in place of it the text of the problem that is shown, below the field.
   * hint: example of the format in the message. kept: keeps its room also without text, so that the
   * field does not move when a message appears.
   */
  protected supportText(error: Problem | null, kept: boolean, hint?: string) {
    const text = this.texts.problem(error, hint) || this.supporting;
    return html`<div part="support" id="support" class="${error ? 'error' : ''} ${text || kept ? '' : 'empty'}" aria-live="polite">${text}</div>`;
  }
}
