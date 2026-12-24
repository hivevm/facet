/** Binding of the text field: properties, events, form, keyboard and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { TextFieldBehavior } from './behavior';

export abstract class TextFieldElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
    clearable: { type: Boolean },
    required: { type: Boolean },
    maxLength: { type: Number, attribute: 'maxlength' },
    disabled: { type: Boolean, reflect: true },
  };
  declare variant: string;
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  declare value: string;
  /** Fixed text before and after the value, such as a currency or a unit. Not part of the value. */
  declare prefixText: string;
  declare suffixText: string;
  /** Offers a button that clears the field. */
  declare clearable: boolean;
  declare required: boolean;
  declare maxLength: number;
  declare disabled: boolean;

  private internals = this.attachInternals();
  private behavior = new TextFieldBehavior((reaction) => {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });

  constructor(variant: string) {
    super();
    this.variant = variant;
    this.label = '';
    this.supporting = '';
    this.error = '';
    this.value = '';
    this.prefixText = '';
    this.suffixText = '';
    this.clearable = false;
    this.required = false;
    this.maxLength = 0;
    this.disabled = false;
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
    const problem = this.disabled ? '' : this.behavior.problem;
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.input);
  }

  /** Icon button of the same design, with part="clear" and a label. */
  protected abstract clearButton(): TemplateResult;

  private get input() { return this.renderRoot.querySelector('input')!; }
  private has(slot: string) { return !!this.querySelector(`:scope > [slot="${slot}"]`); }

  formResetCallback() { this.behavior.reset(); }

  render() {
    const { error } = this.behavior.state;
    const { canClear, counter } = this.behavior;
    const text = error || this.supporting;
    const clear = this.clearable && canClear;
    const leading = this.has('leading-icon'), trailing = this.clearable || this.has('trailing-icon');
    const update = () => this.requestUpdate();
    return html`
      <div part="field" class="${error ? 'error' : ''} ${this.value ? 'populated' : ''} ${leading ? 'with-leading' : ''} ${trailing ? 'with-trailing' : ''}">
        <span part="leading" class="icon" ?hidden=${!leading}><slot name="leading-icon" @slotchange=${update}></slot></span>
        ${this.prefixText ? html`<span part="prefix" id="prefix" class="affix">${this.prefixText}</span>` : nothing}
        <input part="input" id="input" class="control" .value=${this.value} ?disabled=${this.disabled}
          ?required=${this.required} aria-invalid=${error ? 'true' : 'false'} aria-describedby="prefix suffix support counter"
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => e.stopPropagation()}
          @blur=${() => this.behavior.commit()}
          @keydown=${this.onKey}>
        ${this.suffixText ? html`<span part="suffix" id="suffix" class="affix">${this.suffixText}</span>` : nothing}
        <span part="trailing" class="icon" ?hidden=${!trailing}>
          ${clear ? html`<span class="clear" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onClear}>${this.clearButton()}</span>` : nothing}
          <slot name="trailing-icon" ?hidden=${clear} @slotchange=${update}></slot></span>
        <label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
      </div>
      <div class="below">
        <div part="support" id="support" class="${error ? 'error' : ''} ${text || this.required || counter ? '' : 'empty'}" aria-live="polite">${text}</div>
        ${counter ? html`<div part="counter" id="counter" class=${error ? 'error' : ''}>${counter}</div>` : nothing}
      </div>`;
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
