import { LitElement, css, html } from 'lit';
import design from '../spec/design.json';
import { BLACK, ColorFieldBehavior, toHex, type Hsv } from '../behavior';
import { color, px } from '../../shared/css';
import { fieldStyles } from '../../shared/field';

const d = design.sizes.default;
const { panel } = design.variants;

export class H5ColorField extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    disabled: { type: Boolean, reflect: true },
  };
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  /** Color as #rrggbb. */
  declare value: string;
  declare disabled: boolean;

  private internals = this.attachInternals();
  private behavior = new ColorFieldBehavior((reaction) => {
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
    this.value = BLACK;
    this.disabled = false;
    // Only fires here when the focus leaves the whole component.
    this.addEventListener('focusout', () => { this.behavior.close(); this.behavior.commit(); });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.close();
  }

  willUpdate() {
    const s = this.behavior.state;
    if (s.value !== this.value || s.disabled !== this.disabled || s.customError !== this.error) {
      this.behavior.configure({ value: this.value, disabled: this.disabled, customError: this.error });
    }
  }

  updated() {
    const problem = this.disabled ? '' : this.behavior.problem;
    this.internals.setFormValue(this.value);
    this.internals.setValidity(problem ? { customError: true } : {}, problem, this.find('input'));
    const { open } = this.behavior.state, box = this.find('panel');
    if (!this.isConnected || open === box.matches(':popover-open')) return;
    box.togglePopover(open);
    if (open) box.querySelector('input')!.focus();
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('value') ?? BLACK); }

  private find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part="${name}"]`)!; }

  render() {
    const { error, text, hsv, open } = this.behavior.state;
    const { h, s, v } = hsv;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} maxlength="7"
          autocomplete="off" autocapitalize="off" spellcheck="false" aria-invalid=${!!error} aria-describedby="support"
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}
          @keydown=${this.onKey}>
        <label part="label" for="input">${this.label}</label>
        <button part="button" type="button" aria-label="Choose color" aria-haspopup="dialog" aria-expanded=${open} aria-controls="panel"
          ?disabled=${this.disabled} @click=${() => this.behavior.toggle()} @keydown=${this.onEscape}>
          <span part="swatch" style="background: ${toHex(hsv)}"></span></button>
      </div>
      <div part="panel" id="panel" role="dialog" aria-label=${this.label || 'Color'} popover="manual"
        @keydown=${this.onEscape} @mousedown=${this.keepFocus}>
        ${this.slider('h', 'Hue', 360, '°', 'red, yellow, lime, cyan, blue, magenta, red')}
        ${this.slider('s', 'Saturation', 100, ' %', `${toHex({ h, s: 0, v })}, ${toHex({ h, s: 100, v })}`)}
        ${this.slider('v', 'Brightness', 100, ' %', `#000, ${toHex({ h, s, v: 100 })}`)}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${error || this.supporting ? '' : 'empty'}" aria-live="polite">${error || this.supporting}</div>`;
  }

  private slider(key: keyof Hsv, name: string, max: number, unit: string, gradient: string) {
    const value = Math.round(this.behavior.state.hsv[key]);
    return html`<label class="slider"><span>${name}</span><span>${value}${unit}</span>
      <input part="slider" type="range" min="0" max=${max} .value=${String(value)} aria-label=${name} aria-valuetext="${value}${unit}"
        style="--track: linear-gradient(to right, ${gradient})"
        @input=${(e: Event) => { e.stopPropagation(); this.behavior.pick({ [key]: Number((e.target as HTMLInputElement).value) }); }}
        @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}></label>`;
  }

  private onKey(e: KeyboardEvent) {
    this.onEscape(e);
    if (e.key !== 'Enter' || e.isComposing) return;
    this.behavior.commit();
    this.internals.form?.requestSubmit();
  }

  private onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    e.stopPropagation();
    this.behavior.close();
    this.find('button').focus();
  }

  /** A press beside the sliders must not take the focus away from them. */
  private keepFocus(e: Event) {
    if (!(e.target as Element).matches('input')) e.preventDefault();
  }

  static styles = [fieldStyles(d, design.variants, design.colors), css`
    [part="field"] { anchor-name: --field; }
    [part="input"] { padding-right: ${px(d.padding + d.swatch + d.swatchGap)}; }
    [part="label"] { max-width: calc(100% - ${px(2 * d.padding + d.swatch + d.swatchGap)}); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    [part="button"] {
      position: absolute; top: 50%; right: ${px(d.padding - (d.swatchTarget - d.swatch) / 2)}; transform: translateY(-50%); box-sizing: border-box;
      width: ${px(d.swatchTarget)}; height: ${px(d.swatchTarget)}; margin: 0; padding: ${px((d.swatchTarget - d.swatch) / 2)};
      border: 0; border-radius: 50%; background: transparent; cursor: pointer;
    }
    [part="button"]:focus-visible { outline: none; }
    [part="button"]:focus-visible [part="swatch"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="swatch"] {
      display: block; box-sizing: border-box; width: ${px(d.swatch)}; height: ${px(d.swatch)}; border-radius: 50%;
      border: 1px solid ${color(panel.outline)}; forced-color-adjust: none;
    }
    [part="support"].empty { display: none; }

    [part="panel"] {
      position-anchor: --field; position-area: block-end span-inline-end; justify-self: start;
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
      box-sizing: border-box; inset: auto; margin: 4px 0; border: 0; padding: ${px(d.panelPadding)};
      width: ${px(d.panelWidth)}; max-width: calc(100vw - 16px); max-height: calc(50dvh - ${px(d.height / 2 + 4)}); overflow-y: auto;
      border-radius: ${px(d.panelRadius)}; background: ${color(panel.container)}; color: ${color(panel.label)};
      box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15); font-size: ${px(d.labelSize)};
    }
    .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
    [part="slider"] {
      appearance: none; box-sizing: border-box; width: 100%; height: ${px(d.handle)}; margin: 0; cursor: pointer; outline: none;
      background: var(--track) center / 100% ${px(d.track)} no-repeat; forced-color-adjust: none;
    }
    /* The handle has a gap to the track on both sides. */
    [part="slider"]::-webkit-slider-thumb {
      appearance: none; box-sizing: border-box; width: ${px(d.handleWidth + 2 * d.handleGap)}; height: ${px(d.handle)};
      border: solid ${color(panel.container)}; border-width: 0 ${px(d.handleGap)}; background: ${color(panel.handle)};
    }
    [part="slider"]::-moz-range-thumb {
      box-sizing: border-box; width: ${px(d.handleWidth + 2 * d.handleGap)}; height: ${px(d.handle)};
      border: solid ${color(panel.container)}; border-width: 0 ${px(d.handleGap)}; border-radius: 0; background: ${color(panel.handle)};
    }
    [part="slider"]:focus-visible { outline: 3px solid var(--md-sys-color-secondary); border-radius: 4px; }
    @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  `];
}

customElements.define('h5-color-field', H5ColorField);
