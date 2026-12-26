/** Binding of the text field: adds icons, affixes, the clear button and the keyboard to the common part with the text area. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { TextFieldBehavior } from './behavior';
import { TextElement } from '../../shared/text-element';
import type { InputAttributes } from '../../shared/field-element';

export abstract class TextFieldElement extends TextElement {
  static properties: PropertyDeclarations = {
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
    clearable: { type: Boolean },
  };
  /** Fixed text before and after the value, such as a currency or a unit. Not part of the value. */
  declare prefixText: string;
  declare suffixText: string;
  /** Offers a button that clears the field. */
  declare clearable: boolean;

  protected behavior = new TextFieldBehavior((reaction) => this.react(reaction));

  constructor(variant: TextFieldElement['variant']) {
    super(variant);
    this.prefixText = '';
    this.suffixText = '';
    this.clearable = false;
  }

  /** Icon button of the same design, with part="clear" and a label. */
  protected abstract clearButton(): TemplateResult;

  private has(slot: string) { return !!this.querySelector(`:scope > [slot="${slot}"]`); }

  protected inputAttributes(): InputAttributes { return { describedby: 'prefix suffix support counter' }; }

  protected fieldClasses() {
    return `${this.has('leading-icon') ? 'with-leading' : ''} ${this.clearable || this.has('trailing-icon') ? 'with-trailing' : ''}`;
  }

  /** Leading icon and prefix. */
  protected beforeInput() {
    const update = () => this.requestUpdate();
    return html`
      <span part="leading" class="icon" ?hidden=${!this.has('leading-icon')}><slot name="leading-icon" @slotchange=${update}></slot></span>
      ${this.prefixText ? html`<span part="prefix" id="prefix" class="affix">${this.prefixText}</span>` : nothing}`;
  }

  /** Suffix, and the trailing icon or the clear button. */
  protected afterInput() {
    const clear = this.clearable && this.behavior.canClear, update = () => this.requestUpdate();
    return html`
      ${this.suffixText ? html`<span part="suffix" id="suffix" class="affix">${this.suffixText}</span>` : nothing}
      <span part="trailing" class="icon" ?hidden=${!(this.clearable || this.has('trailing-icon'))}>
        ${clear ? html`<span class="clear" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onClear}>${this.clearButton()}</span>` : nothing}
        <slot name="trailing-icon" ?hidden=${clear} @slotchange=${update}></slot></span>`;
  }

  /** A press on the button does not take the focus from the input, so that the input is not completed in between. */
  private onClear() {
    this.input.focus();
    this.behavior.clear();
  }
}
