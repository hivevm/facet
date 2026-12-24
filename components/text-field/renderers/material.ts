import { LitElement, css, html, nothing } from 'lit';
import design from '../spec/design.json';
import { TextFieldBehavior } from '../behavior';
import { color, fieldStyles, px } from '../../shared/field';
import '../../icon-button/renderers/material';

const d = design.sizes.default;

export class H5TextField extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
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
  declare variant: keyof typeof design.variants;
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

  constructor() {
    super();
    this.variant = 'filled';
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

  private get input() { return this.renderRoot.querySelector('input')!; }
  private has(slot: string) { return !!this.querySelector(`:scope > [slot="${slot}"]`); }

  formResetCallback() { this.behavior.reset(); }

  render() {
    const { error } = this.behavior.state;
    const { canClear, counter } = this.behavior;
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
          ${clear ? html`<h5-icon-button part="clear" aria-label="Clear" @mousedown=${(e: Event) => e.preventDefault()} @click=${this.onClear}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm3.6-13L12 10.6 8.4 7 7 8.4 10.6 12 7 15.6 8.4 17l3.6-3.6 3.6 3.6 1.4-1.4-3.6-3.6L17 8.4z"></path></svg>
          </h5-icon-button>` : nothing}
          <slot name="trailing-icon" ?hidden=${clear} @slotchange=${update}></slot></span>
        <label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
      </div>
      <div class="below">
        <div part="support" id="support" class=${error ? 'error' : ''} aria-live="polite">${error || this.supporting}</div>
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

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { --leading: 0px; --trailing: 0px; display: flex; }
    .with-leading { --leading: ${px(d.icon + d.iconGap)}; }
    .with-trailing { --trailing: ${px(d.icon + d.iconGap)}; }
    .control { flex: 1; width: 0; min-width: 0; }
    [part="label"] {
      left: calc(${px(d.padding)} + var(--leading)); max-width: calc(100% - ${px(2 * d.padding)} - var(--leading) - var(--trailing));
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .icon { flex: none; align-self: center; display: flex; align-items: center; justify-content: center; width: ${px(d.icon)}; height: ${px(d.icon)}; color: ${color(design.colors.icon)}; }
    .icon[hidden] { display: none; }
    [part="leading"] { margin-left: ${px(d.padding)}; }
    [part="trailing"] { margin-right: ${px(d.padding)}; }
    .error [part="trailing"] { color: ${color(design.colors.error)}; --md-sys-color-on-surface-variant: ${color(design.colors.error)}; }
    /* An icon button is larger than the icon and extends beyond its place on all sides. */
    ::slotted(*), [part="clear"] { flex: none; }
    ::slotted(svg) { width: 100%; height: 100%; fill: currentColor; }

    /* Without a value, the label is in their place. */
    .affix {
      flex: none; visibility: hidden; padding: ${px(d.paddingOutlined)} 0; white-space: pre; cursor: text;
      font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(design.colors.affix)};
    }
    [part="field"]:is(:focus-within, .populated) .affix { visibility: visible; }
    :host([variant="filled"]) .affix { padding-top: ${px(d.height - d.paddingBlock - d.lineHeight)}; padding-bottom: ${px(d.paddingBlock)}; }
    :host([variant]) [part="prefix"] { padding-left: ${px(d.padding)}; }
    :host([variant]) [part="prefix"] ~ .control { padding-left: ${px(d.affixGap)}; }
    :host([variant]) [part="suffix"] { padding-right: ${px(d.padding)}; }
    :host([variant]) .control:has(~ [part="suffix"]) { padding-right: ${px(d.affixGap)}; }

    .below { display: flex; }
    [part="support"] { flex: 1; min-width: 0; }
    [part="counter"] {
      flex: none; padding: ${px(d.supportGap)} ${px(d.padding)} 0 0;
      font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(design.colors.supporting)};
    }
    [part="counter"].error { color: ${color(design.colors.error)}; }
  `];
}

customElements.define('h5-text-field', H5TextField);
