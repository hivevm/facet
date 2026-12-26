/**
 * Binding of the color picker: a part of the field that opens it, not an element of its own (ADR 012). It renders into the shadow root of the field.
 * Three sliders: hue, saturation and brightness. The look comes from the field's design.
 */
import { html, type ReactiveControllerHost, type TemplateResult } from 'lit';
import { ColorPickerBehavior, toHex, type ColorPickerConfig, type Hsv } from './color-picker';
import type { Texts } from '../texts';

/** What the field gets: the color while a slider moves, and the end of the move. */
export interface ColorPickerCallbacks {
  input(value: string): void;
  change(): void;
}

export class ColorPickerView {
  protected behavior = new ColorPickerBehavior((reaction) => {
    if (this.quiet) return;
    this.host.requestUpdate();
    if (reaction === 'input') this.callbacks.input(this.behavior.state.value);
    else if (reaction === 'change') this.callbacks.change();
  });
  /** While the picker takes the value, during the render: no further update. */
  private quiet = false;

  constructor(private host: ReactiveControllerHost, private texts: Texts, private callbacks: ColorPickerCallbacks) {}

  render(config: ColorPickerConfig): TemplateResult {
    const b = this.behavior, st = b.state;
    if (st.value !== config.value || st.disabled !== config.disabled) {
      this.quiet = true;
      try { b.configure(config); } finally { this.quiet = false; }
    }
    const { h, s, v } = st.hsv, m = this.texts.messages;
    return html`<div part="picker" class=${config.disabled ? 'disabled' : ''}>
      ${this.slider('h', m.hue, 360, '°', 'red, yellow, lime, cyan, blue, magenta, red', config.disabled)}
      ${this.slider('s', m.saturation, 100, ' %', `${toHex({ h, s: 0, v })}, ${toHex({ h, s: 100, v })}`, config.disabled)}
      ${this.slider('v', m.brightness, 100, ' %', `#000, ${toHex({ h, s, v: 100 })}`, config.disabled)}
    </div>`;
  }

  private slider(key: keyof Hsv, name: string, max: number, unit: string, gradient: string, disabled: boolean) {
    const value = Math.round(this.behavior.state.hsv[key]);
    return html`<label class="slider"><span>${name}</span><span>${value}${unit}</span>
      <input part="slider" type="range" min="0" max=${max} .value=${String(value)} ?disabled=${disabled} aria-label=${name} aria-valuetext="${value}${unit}"
        style="--track: linear-gradient(to right, ${gradient})"
        @input=${(e: Event) => { e.stopPropagation(); this.behavior.pick({ [key]: Number((e.target as HTMLInputElement).value) }); }}
        @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}></label>`;
  }
}
