/** Binding of the text field: adds icons, affixes, the clear button and the keyboard to the common part with the text area. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { TextFieldBehavior } from './behavior';
import { TextElement } from '../../shared/text-element';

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

  render() {
    const { error } = this.behavior.state;
    const clear = this.clearable && this.behavior.canClear;
    const leading = this.has('leading-icon'), trailing = this.clearable || this.has('trailing-icon');
    const update = () => this.requestUpdate();
    return html`
      <div part="field" class="${error ? 'error' : ''} ${this.value ? 'populated' : ''} ${leading ? 'with-leading' : ''} ${trailing ? 'with-trailing' : ''}">
        <span part="leading" class="icon" ?hidden=${!leading}><slot name="leading-icon" @slotchange=${update}></slot></span>
        ${this.prefixText ? html`<span part="prefix" id="prefix" class="affix">${this.prefixText}</span>` : nothing}
        <input part="input" id="input" class="control" .value=${this.value} ?disabled=${this.disabled}
          ?required=${this.required} aria-invalid=${error ? 'true' : 'false'} aria-describedby="prefix suffix support counter"
          @input=${this.onInput} @change=${(e: Event) => e.stopPropagation()}
          @blur=${() => this.behavior.commit()}
          @keydown=${this.onKey}>
        ${this.suffixText ? html`<span part="suffix" id="suffix" class="affix">${this.suffixText}</span>` : nothing}
        <span part="trailing" class="icon" ?hidden=${!trailing}>
          ${clear ? html`<span class="clear" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onClear}>${this.clearButton()}</span>` : nothing}
          <slot name="trailing-icon" ?hidden=${clear} @slotchange=${update}></slot></span>
        ${this.labelText()}
      </div>
      ${this.below()}`;
  }

  /** A press on the button does not take the focus from the input, so that the input is not completed in between. */
  private onClear() {
    this.input.focus();
    this.behavior.clear();
  }

  private onKey(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.isComposing) return;
    this.behavior.commit();
    this.internals.form?.requestSubmit();
  }
}
