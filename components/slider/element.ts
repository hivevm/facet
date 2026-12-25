/** Binding of the slider: properties, events, form, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations } from 'lit';
import { SliderBehavior } from './behavior';

/** The native slider brings pointer, touch and keyboard. It is invisible and lies above the drawn one. */
export abstract class SliderElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    unit: {},
    disabled: { type: Boolean, reflect: true },
  };
  /** Name for screen readers, it is not visible. */
  declare label: string;
  declare value: number;
  declare min: number;
  declare max: number;
  declare step: number;
  /** Shown and read after the value, for example " %". */
  declare unit: string;
  declare disabled: boolean;

  private internals = this.attachInternals();
  protected behavior = new SliderBehavior((reaction) => {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });

  constructor() {
    super();
    this.label = '';
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.unit = '';
    this.disabled = false;
  }

  willUpdate() {
    const { value, min, max, step, disabled } = this, s = this.behavior.state;
    if (s.value !== value || s.min !== min || s.max !== max || s.step !== step || s.disabled !== disabled) this.behavior.configure({ value, min, max, step, disabled });
  }

  updated() { this.internals.setFormValue(String(this.value)); }
  formResetCallback() { this.behavior.reset(Number(this.getAttribute('value') ?? this.min)); }

  render() {
    const { value, min, max, step } = this.behavior.state, { fraction } = this.behavior;
    const text = `${value}${this.unit}`;
    return html`<div part="slider" style="--at: ${fraction}">
      <input part="input" type="range" .min=${String(min)} .max=${String(max)} .step=${step > 0 ? String(step) : 'any'} .value=${String(value)} ?disabled=${this.disabled}
        aria-label=${this.label || nothing} aria-valuetext=${this.unit ? text : nothing}
        @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).valueAsNumber); }}
        @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}>
      <div part="active"></div><div part="track"></div>
      <div part="handle"></div>
      <div part="value" aria-hidden="true">${text}</div>
    </div>`;
  }
}
