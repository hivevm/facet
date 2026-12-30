/**
 * Binding of the color picker: a part of the field that opens it, not an element of its own
 * (ARCH-views-render-into-host). It renders into the shadow root of the field. A switch between the
 * models HSV, RGB, HSL and CMYK, a slider with a number for every value of the model, and Cancel
 * and OK. The look comes from the field's design.
 */
import { html, type ReactiveControllerHost, type TemplateResult } from 'lit';
import { CHANNELS, ColorPickerBehavior, MODELS, fromModel, type ColorPickerConfig, type Model } from './behavior';
import type { Messages } from '../../messages';
import type { Texts } from '../../texts';
import { pickerActions, type PickerButtons } from '../actions';

/**
 * What the design adds: the look of Cancel and OK, which the framework renders
 * (pickers/actions.ts).
 */
export interface ColorPickerLook {
  buttons: PickerButtons;
}

/** What the field gets: the confirmed color, or the end without one. */
export interface ColorPickerCallbacks {
  change(value: string): void;
  cancel(): void;
}

/** Colors along a slider, from 0 to its largest value: seven, enough for the hue. */
const STOPS = 7;

export class ColorPickerView {
  protected behavior = new ColorPickerBehavior((reaction) => {
    if (this.quiet) return;
    this.host.requestUpdate();
    if (reaction === 'change') this.callbacks.change(this.behavior.state.draft);
    else if (reaction === 'cancel') this.callbacks.cancel();
  });
  /** While the picker takes the value, during the render: no further update. */
  private quiet = false;

  constructor(private host: ReactiveControllerHost, private texts: Texts, private callbacks: ColorPickerCallbacks) {}

  /** Begins anew at the color of the field. The model stays from the last time. */
  open() { this.behavior.start(); }

  render(config: ColorPickerConfig, look: ColorPickerLook): TemplateResult {
    const b = this.behavior, st = b.state;
    if (st.value !== config.value || st.disabled !== config.disabled) {
      this.quiet = true;
      try { b.configure(config); } finally { this.quiet = false; }
    }
    const m = this.texts.messages, { model, draft, disabled } = st;
    return html`<div part="picker" class=${disabled ? 'disabled' : ''} @keydown=${(e: KeyboardEvent) => this.onKey(e)}>
      <div part="models" role="radiogroup" aria-label=${m.colorModel} @keydown=${(e: KeyboardEvent) => this.onModelKey(e)}>
        ${MODELS.map((name) => html`<button part="model${name === model ? ' current' : ''}" type="button" role="radio" aria-checked=${name === model}
          tabindex=${name === model ? 0 : -1} ?disabled=${disabled} @click=${() => b.show(name)}>${name.toUpperCase()}</button>`)}
      </div>
      ${CHANNELS[model].map((_, i) => this.slider(i))}
      <div part="footer">
        <span part="preview" class=${draft ? '' : 'empty'} style=${draft ? `background: ${draft}` : ''}></span>
        <span part="hex">${draft}</span>
        ${pickerActions(m, look.buttons, () => b.cancel(), () => b.accept(), b.canConfirm)}
      </div>
    </div>`;
  }

  private slider(index: number) {
    const { model, values, disabled } = this.behavior.state, channel = CHANNELS[model][index]!;
    const name = this.texts.messages[channel.name], value = Math.round(values[index] ?? 0), id = `color-${index}`;
    const stops = Array.from({ length: STOPS }, (_, i) => fromModel(model, values.map((v, j) => (j === index ? (i * channel.max) / (STOPS - 1) : v))));
    const pick = (e: Event) => { e.stopPropagation(); this.behavior.pick(index, Number((e.target as HTMLInputElement).value)); };
    return html`<div class="slider">
      <label for=${id}>${name}</label>
      <span class="number"><input part="number" type="number" min="0" max=${channel.max} step="1" .value=${String(value)} ?disabled=${disabled}
        aria-label=${name} @input=${pick} @change=${(e: Event) => e.stopPropagation()}>${channel.unit.trim()}</span>
      <input part="slider" id=${id} type="range" min="0" max=${channel.max} .value=${String(value)} ?disabled=${disabled} aria-valuetext="${value}${channel.unit}"
        style="--track: linear-gradient(to right, ${stops.join(', ')})" @input=${pick} @change=${(e: Event) => e.stopPropagation()}></div>`;
  }

  /** Enter in a slider or a number: OK. */
  private onKey(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.isComposing || !(e.target as Element).matches('input')) return;
    e.preventDefault();
    this.behavior.accept();
  }

  /** The arrow keys choose the previous or the next model, like radio buttons. */
  private onModelKey(e: KeyboardEvent) {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!step || this.behavior.state.disabled) return;
    e.preventDefault();
    const at = MODELS.indexOf(this.behavior.state.model), next = MODELS[(at + step + MODELS.length) % MODELS.length] as Model;
    this.behavior.show(next);
    const group = e.currentTarget as HTMLElement;
    this.host.updateComplete.then(() => group.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }
}
