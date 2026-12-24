import { LitElement, css, html, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { TextFieldBehavior } from '../behavior';

const d = design.sizes.default;
const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
const px = (n: number) => unsafeCSS(`${n}px`);
const { filled, outlined } = design.variants;

export class H5TextField extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    value: {},
    required: { type: Boolean },
    maxLength: { type: Number, attribute: 'maxlength' },
    disabled: { type: Boolean, reflect: true },
  };
  declare variant: keyof typeof design.variants;
  declare label: string;
  declare supporting: string;
  declare value: string;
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
    this.value = '';
    this.required = false;
    this.maxLength = 0;
    this.disabled = false;
  }

  willUpdate() {
    const s = this.behavior.state;
    if (s.value !== this.value || s.required !== this.required || s.maxLength !== this.maxLength || s.disabled !== this.disabled) {
      this.behavior.configure({ value: this.value, required: this.required, maxLength: this.maxLength, disabled: this.disabled });
    }
  }

  updated() {
    this.internals.setFormValue(this.value);
    const problem = this.disabled ? '' : this.behavior.problem;
    const input = this.renderRoot.querySelector('input')!;
    this.internals.setValidity(problem ? { customError: true } : {}, problem, input);
  }

  formResetCallback() { this.behavior.reset(); }

  render() {
    const { error } = this.behavior.state;
    const text = error || this.supporting;
    return html`
      <div part="field" class=${error ? 'error' : ''}>
        <input part="input" id="input" placeholder=" " .value=${this.value} ?disabled=${this.disabled}
          ?required=${this.required} aria-invalid=${error ? 'true' : 'false'} aria-describedby="support"
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => e.stopPropagation()}
          @blur=${() => this.behavior.commit()}
          @keydown=${this.onKey}>
        <label part="label" for="input">${this.label}${this.required ? ' *' : ''}</label>
      </div>
      <div part="support" id="support" class=${error ? 'error' : ''} aria-live="polite">${text}</div>`;
  }

  private onKey(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.isComposing) return;
    this.behavior.commit();
    this.internals.form?.requestSubmit();
  }

  static styles = css`
    :host { display: inline-block; width: 260px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="field"] { position: relative; height: ${px(d.height)}; border-radius: ${px(d.radius)}; }
    input {
      box-sizing: border-box; width: 100%; height: 100%; border: 0; outline: 0; background: transparent;
      padding: 0 ${px(d.padding)}; border-radius: inherit; font: inherit; font-size: ${px(d.fontSize)};
      color: var(--md-sys-color-on-surface); caret-color: var(--md-sys-color-primary);
    }
    label {
      position: absolute; left: ${px(d.padding)}; top: 50%; transform: translateY(-50%); pointer-events: none;
      font-size: ${px(d.fontSize)}; line-height: 1.33; color: var(--md-sys-color-on-surface-variant);
    }
    input:focus + label { color: var(--md-sys-color-primary); }
    input:focus + label, input:not(:placeholder-shown) + label { font-size: ${px(d.labelSize)}; }

    :host([variant="filled"]) [part="field"] {
      background: ${color(filled.container)}; border-radius: ${px(d.radius)} ${px(d.radius)} 0 0;
      box-shadow: inset 0 ${px(-d.indicator)} 0 ${color(filled.outline)};
    }
    :host([variant="filled"]) input { padding-top: 16px; }
    :host([variant="filled"]) input:focus + label,
    :host([variant="filled"]) input:not(:placeholder-shown) + label { top: 16px; }
    :host([variant="filled"]) [part="field"]:focus-within { box-shadow: inset 0 ${px(-d.indicatorFocus)} 0 var(--md-sys-color-primary); }

    :host([variant="outlined"]) [part="field"] { box-shadow: inset 0 0 0 ${px(d.indicator)} ${color(outlined.outline)}; }
    :host([variant="outlined"]) [part="field"]:focus-within { box-shadow: inset 0 0 0 ${px(d.indicatorFocus)} var(--md-sys-color-primary); }
    :host([variant="outlined"]) input:focus + label,
    :host([variant="outlined"]) input:not(:placeholder-shown) + label {
      top: 0; left: ${px(d.padding - 4)}; padding: 0 4px; background: var(--md-sys-color-surface);
    }

    :host([variant]) [part="field"].error { box-shadow: inset 0 0 0 0 transparent, inset 0 -3px 0 var(--md-sys-color-error); }
    :host([variant="outlined"]) [part="field"].error { box-shadow: inset 0 0 0 2px var(--md-sys-color-error); }
    [part="field"].error label { color: var(--md-sys-color-error) !important; }

    [part="support"] { min-height: 16px; padding: 4px ${px(d.padding)} 0; font-size: ${px(d.supportSize)}; line-height: 16px; color: var(--md-sys-color-on-surface-variant); }
    [part="support"].error { color: var(--md-sys-color-error); }
    :host([disabled]) { opacity: .38; }
  `;
}

customElements.define('h5-text-field', H5TextField);
