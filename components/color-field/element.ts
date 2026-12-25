/** Binding of the color field: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { LitElement, html, type PropertyDeclarations } from 'lit';
import { BLACK, ColorFieldBehavior, toHex, type Hsv } from './behavior';
import { Texts } from '../shared/texts';

export abstract class ColorFieldElement extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    label: {},
    supporting: {},
    error: {},
    value: {},
    disabled: { type: Boolean, reflect: true },
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  declare label: string;
  declare supporting: string;
  /** Own error message. Shown immediately, makes the field invalid until it is cleared. */
  declare error: string;
  /** Color as #rrggbb. */
  declare value: string;
  declare disabled: boolean;

  private internals = this.attachInternals();
  /** Texts in the language of the page, see shared/messages.ts. */
  protected texts = new Texts(this);
  protected behavior = new ColorFieldBehavior((reaction) => {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    if (reaction) this.dispatchEvent(new Event(reaction, { bubbles: true, composed: true }));
  });

  constructor(variant: ColorFieldElement['variant']) {
    super();
    this.variant = variant;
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
    const problem = this.disabled ? '' : this.texts.problem(this.behavior.problem, this.behavior.hint);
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
    const { error, text, hsv, open } = this.behavior.state, m = this.texts.messages;
    const { h, s, v } = hsv;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${text ? 'populated' : ''}">
        <input part="input" id="input" class="control" .value=${text} ?disabled=${this.disabled} maxlength="7"
          autocomplete="off" autocapitalize="off" spellcheck="false" aria-invalid=${!!error} aria-describedby="support"
          @input=${(e: Event) => { e.stopPropagation(); this.behavior.input((e.target as HTMLInputElement).value); }}
          @change=${(e: Event) => { e.stopPropagation(); this.behavior.commit(); }}
          @keydown=${this.onKey}>
        <label part="label" for="input">${this.label}</label>
        <button part="button" type="button" aria-label=${m.chooseColor} aria-haspopup="dialog" aria-expanded=${open} aria-controls="panel"
          ?disabled=${this.disabled} @click=${() => this.behavior.toggle()} @keydown=${this.onEscape}>
          <span part="swatch" style="background: ${toHex(hsv)}"></span></button>
      </div>
      <div part="panel" id="panel" role="dialog" aria-label=${this.label || m.color} popover="manual"
        @keydown=${this.onEscape} @mousedown=${this.keepFocus}>
        ${this.slider('h', m.hue, 360, '°', 'red, yellow, lime, cyan, blue, magenta, red')}
        ${this.slider('s', m.saturation, 100, ' %', `${toHex({ h, s: 0, v })}, ${toHex({ h, s: 100, v })}`)}
        ${this.slider('v', m.brightness, 100, ' %', `#000, ${toHex({ h, s, v: 100 })}`)}
      </div>
      <div part="support" id="support" class="${error ? 'error' : ''} ${error || this.supporting ? '' : 'empty'}" aria-live="polite">${this.texts.problem(error, this.behavior.hint) || this.supporting}</div>`;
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
}
