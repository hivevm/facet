/** Common binding of text field and text area: properties, events, form, supporting text and counter. */
import { html, nothing, type PropertyDeclarations } from 'lit';
import type { Reaction, TextBehavior } from './text';
import { FieldElement } from './control-element';

export abstract class TextElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    value: {},
    maxLength: { type: Number, attribute: 'maxlength' },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare value: string;
  declare maxLength: number;

  protected abstract behavior: TextBehavior;

  constructor(variant: TextElement['variant']) {
    super();
    this.variant = variant;
    this.value = '';
    this.maxLength = 0;
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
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
    this.submit(this.value);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem), this.input);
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
