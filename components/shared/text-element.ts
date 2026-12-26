/** Common binding of text field and text area, the type text: the length and its counter. Everything else: field-element.ts. */
import { html, nothing, type PropertyDeclarations } from 'lit';
import type { TextBehavior, TextState } from './text';
import { TypedFieldElement } from './field-element';

export abstract class TextElement extends TypedFieldElement<TextState> {
  static properties: PropertyDeclarations = {
    maxLength: { type: Number, attribute: 'maxlength' },
  };
  declare maxLength: number;

  protected abstract behavior: TextBehavior;

  constructor(variant: TextElement['variant']) {
    super(variant);
    this.maxLength = 0;
  }

  protected config() { return { ...super.config(), maxLength: this.maxLength }; }

  // Until ADR 011 step 7, a text returns to empty, not to the attribute value.
  formResetCallback() { this.behavior.reset(); }

  /** Supporting text or error, and the character counter. */
  protected below() {
    const { error } = this.behavior.state, { counter } = this.behavior;
    return html`<div class="below">
        ${this.support(!!counter)}
        ${counter ? html`<div part="counter" id="counter" class=${error ? 'error' : ''}>${counter}</div>` : nothing}
      </div>`;
  }
}
