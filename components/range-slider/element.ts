/** Binding of the range slider: properties, events, form, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, nothing, type PropertyDeclarations } from 'lit';
import { live } from 'lit/directives/live.js';
import { RangeSliderBehavior, type Handle } from './behavior';
import { Texts } from '../shared/texts';

/** Two native sliders bring touch and keyboard, one for each handle. They are invisible and lie above the drawn ones. */
export abstract class RangeSliderElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    label: {},
    start: { type: Number },
    end: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    unit: {},
    disabled: { type: Boolean, reflect: true },
  };
  /** Name for screen readers, it is not visible. Each handle adds whether it is the minimum or the maximum. */
  declare label: string;
  declare start: number;
  declare end: number;
  declare min: number;
  declare max: number;
  declare step: number;
  /** Shown and read after the values, for example " €". */
  declare unit: string;
  declare disabled: boolean;

  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  private internals = this.attachInternals();
  protected behavior = new RangeSliderBehavior((reaction) => {
    this.start = this.behavior.state.start;
    this.end = this.behavior.state.end;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });

  constructor() {
    super();
    this.label = '';
    this.start = 0;
    this.end = 100;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.unit = '';
    this.disabled = false;
  }

  willUpdate() {
    const { start, end, min, max, step, disabled } = this, s = this.behavior.state;
    if (s.start !== start || s.end !== end || s.min !== min || s.max !== max || s.step !== step || s.disabled !== disabled) {
      this.behavior.configure({ start, end, min, max, step, disabled });
    }
  }

  /** Both values under the name of the slider, first the start. */
  updated() {
    const name = this.getAttribute('name');
    const data = new FormData();
    if (name) for (const value of [this.start, this.end]) data.append(name, String(value));
    this.internals.setFormValue(name ? data : null);
  }

  formResetCallback() {
    const value = (name: string, fallback: number) => (this.hasAttribute(name) ? Number(this.getAttribute(name)) : fallback);
    this.behavior.reset(value('start', this.min), value('end', this.max));
  }

  render() {
    const b = this.behavior, { start, end } = b.state, m = this.texts.messages;
    // Two handles in one place: the one with more room lies above, the start in the upper half.
    const top: Handle = start === end && b.fraction('start') > 0.5 ? 'start' : 'end';
    return html`<div part="slider" role="group" aria-label=${this.label || nothing}
      style="--from: ${b.fraction('start')}; --to: ${b.fraction('end')}" @pointerdown=${this.onTrack}>
      ${this.input('start', m.rangeStart(this.label), top)}${this.input('end', m.rangeEnd(this.label), top)}
      <div part="track start"></div><div part="active"></div><div part="track end"></div>
      <div part="handle start"></div><div part="handle end"></div>
      <div part="value start" aria-hidden="true">${start}${this.unit}</div>
      <div part="value end" aria-hidden="true">${end}${this.unit}</div>
    </div>`;
  }

  private input(handle: Handle, name: string, top: Handle) {
    const { min, max, step } = this.behavior.state, value = this.behavior.state[handle];
    return html`<input part="input ${handle}" class=${handle === top ? 'top' : ''} type="range" .min=${String(min)} .max=${String(max)}
      .step=${step > 0 ? String(step) : 'any'} .value=${live(String(value))} ?disabled=${this.disabled}
      aria-label=${name} aria-valuetext=${this.unit ? `${value}${this.unit}` : nothing}
      @input=${(e: Event) => { e.stopPropagation(); this.behavior.input(handle, (e.target as HTMLInputElement).valueAsNumber); this.requestUpdate(); }}
      @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}>`;
  }

  /** A press beside the handles moves the nearest one there. The handles themselves are the native sliders. */
  private onTrack(e: PointerEvent) {
    if (this.disabled || e.button !== 0 || (e.target as Element).matches('input')) return;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const handle = this.renderRoot.querySelector('[part~="handle"]')!.getBoundingClientRect().width;
    const fraction = Math.max(0, Math.min(1, (e.clientX - box.left - handle / 2) / Math.max(1, box.width - handle)));
    const { min, max } = this.behavior.state;
    const moved = this.behavior.press(min + fraction * (max - min));
    this.renderRoot.querySelector<HTMLElement>(`[part~="input"][part~="${moved}"]`)!.focus();
    e.preventDefault();
  }
}
