/** Binding of the color picker: properties, events, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { html, LitElement } from 'lit';
import { ColorPickerBehavior, toHex, type Hsv, type Reaction } from './behavior';
import { PickerElement } from '../../shared/picker-element';

/** Three sliders: hue, saturation and brightness. The focus goes to the first one. */
export abstract class ColorPickerElement extends PickerElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  protected behavior = new ColorPickerBehavior((reaction) => this.react(reaction));

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
  }

  willUpdate() {
    const s = this.behavior.state;
    if (s.value !== this.value || s.disabled !== this.disabled) {
      this.behavior.configure({ value: this.value, disabled: this.disabled });
      // Not a color: none.
      this.value = this.behavior.state.value;
    }
  }

  render() {
    const { h, s, v } = this.behavior.state.hsv, m = this.texts.messages;
    return html`<div part="container">
      ${this.slider('h', m.hue, 360, '°', 'red, yellow, lime, cyan, blue, magenta, red')}
      ${this.slider('s', m.saturation, 100, ' %', `${toHex({ h, s: 0, v })}, ${toHex({ h, s: 100, v })}`)}
      ${this.slider('v', m.brightness, 100, ' %', `#000, ${toHex({ h, s, v: 100 })}`)}
    </div>`;
  }

  private slider(key: keyof Hsv, name: string, max: number, unit: string, gradient: string) {
    const value = Math.round(this.behavior.state.hsv[key]);
    return html`<label class="slider"><span>${name}</span><span>${value}${unit}</span>
      <input part="slider" type="range" min="0" max=${max} .value=${String(value)} ?disabled=${this.disabled} aria-label=${name} aria-valuetext="${value}${unit}"
        style="--track: linear-gradient(to right, ${gradient})"
        @input=${(e: Event) => { e.stopPropagation(); this.behavior.pick({ [key]: Number((e.target as HTMLInputElement).value) }); }}
        @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}></label>`;
  }
}
