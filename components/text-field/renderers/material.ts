import { LitElement, html } from 'lit';
import design from '../spec/design.json';
import { TextFieldBehavior } from '../behavior';
import { fieldStyles } from '../../shared/field';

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
      <div part="field" class="${error ? 'error' : ''} ${this.value ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${this.value} ?disabled=${this.disabled}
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

  static styles = fieldStyles(design.sizes.default, design.variants, design.colors);
}

customElements.define('h5-text-field', H5TextField);
