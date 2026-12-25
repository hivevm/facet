/** Common binding of text field and text area: properties, events, form, supporting text and counter. */
import { LitElement, html, nothing, type PropertyDeclarations } from 'lit';
import type { Reaction, TextBehavior } from './text';
import { Texts } from './texts';

export abstract class TextElement extends LitElement {
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    required: { type: Boolean },
    maxLength: { type: Number, attribute: 'maxlength' },
    disabled: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  declare value: string;
  declare required: boolean;
  declare maxLength: number;
  declare disabled: boolean;

  protected internals = this.attachInternals();
  protected abstract behavior: TextBehavior;

  constructor(variant: TextElement['variant']) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.required = false;
    this.maxLength = 0;
    this.disabled = false;
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  }

  willUpdate() {
    const s = this.behavior.state;
    if (s.value !== this.value || s.required !== this.required || s.maxLength !== this.maxLength || s.disabled !== this.disabled || s.customError !== this.error) {
      this.behavior.configure({
        value: this.value, required: this.required, maxLength: this.maxLength, disabled: this.disabled, customError: this.error,
      });
    }
  }

  updated() {
    this.internals.setFormValue(this.value);
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.input);
  }

  protected get input() { return this.renderRoot.querySelector<HTMLInputElement | HTMLTextAreaElement>('.control')!; }

  formResetCallback() { this.behavior.reset(); }

  protected onInput(e: Event) {
    e.stopPropagation();
    this.behavior.input((e.target as HTMLInputElement | HTMLTextAreaElement).value);
  }

  protected labelText() { return html`<label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>`; }

  /** Supporting text or error, and the character counter. */
  protected below() {
    const { error } = this.behavior.state, { counter } = this.behavior;
    const text = this.texts.problem(error) || this.supporting;
    return html`<div class="below">
        <div part="support" id="support" class="${error ? 'error' : ''} ${text || this.required || counter ? '' : 'empty'}" aria-live="polite">${text}</div>
        ${counter ? html`<div part="counter" id="counter" class=${error ? 'error' : ''}>${counter}</div>` : nothing}
      </div>`;
  }
}
