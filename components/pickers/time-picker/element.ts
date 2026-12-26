/**
 * Binding of the time picker: properties, events, keyboard, ARIA and the markup that carries them. A renderer adds the look.
 * A clock to press or drag, or two inputs to type in, and Cancel and OK. With modal the layout of a dialog in low windows.
 */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { TimePickerBehavior, type Mode, type Reaction, type TimePickerConfig, type Unit } from './behavior';
import { PickerElement } from '../../shared/picker-element';

/** Movement in px from which a press counts as dragging. */
const DRAG = 4;

export abstract class TimePickerElement extends PickerElement {
  static properties: PropertyDeclarations = {
    mode: {},
    modal: { type: Boolean, reflect: true },
  };
  /** How it starts: with the dial or with inputs. People can switch. */
  declare mode: Mode;
  /** Set by the field when it shows the picker as a modal dialog. */
  declare modal: boolean;

  /** Buttons to cancel and confirm, and to switch to the other mode, with the design of the renderer. */
  protected abstract actions(cancel: () => void, confirm: () => void, canConfirm: boolean, toggle: () => void): TemplateResult;

  protected behavior: TimePickerBehavior;
  /** What gets the focus after the next update. */
  private follow = '';
  /** Where the current press on the dial started, and whether it became dragging. */
  private press?: { x: number; y: number; moved: boolean };

  /** now: for tests, the current time. */
  constructor(now?: () => Date) {
    super();
    this.mode = 'dial';
    this.modal = false;
    this.behavior = new TimePickerBehavior((reaction) => this.react(reaction), now);
  }

  /** The focus goes to the dial, or to the input of the hour. */
  focus(options?: FocusOptions) {
    this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(this.first)?.focus(options));
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.value = this.behavior.state.value;
    this.requestUpdate();
    this.emit(reaction);
  }

  willUpdate() {
    const { value, min, max, disabled } = this;
    const config: TimePickerConfig = { value, min, max, disabled, locale: this.locale || this.texts.lang };
    const s = this.behavior.state;
    if ((Object.keys(config) as (keyof TimePickerConfig)[]).some((key) => s[key] !== config[key])) {
      this.behavior.configure(config);
      // Not a time: none.
      this.value = s.value;
    }
  }

  updated() {
    if (this.follow) this.renderRoot.querySelector<HTMLElement>(this.follow)?.focus();
    this.follow = '';
  }

  private get first() { return this.mode === 'input' ? '#hour' : '[part="dial"]'; }

  render() {
    const b = this.behavior, input = this.mode === 'input', note = input && b.draft ? this.texts.problem(b.beyond(b.draft)) : '', m = this.texts.messages;
    const toggle = () => { this.mode = input ? 'dial' : 'input'; this.follow = this.first; };
    return html`<div part="container" class="${input ? 'input' : 'dial'} ${this.modal ? 'modal' : ''}">
      <div part="headline" id="name">${input ? m.enterTime : m.selectTime}</div>
      <div part="clock" class=${b.twelve ? 'twelve' : ''}>
        <div class="units">${this.unit('hour')}<span part="separator" aria-hidden="true">:</span>${this.unit('minute')}</div>
        ${b.twelve ? html`<div part="periods" role="group" aria-label=${m.halfOfDay}>${b.periods.map(({ value, label }) => html`
          <button part="period ${value === b.period ? 'current' : ''}" type="button" aria-pressed=${value === b.period} ?disabled=${this.disabled || !b.hasPeriod(value)}
            @click=${() => b.setPeriod(value)}>${label}</button>`)}</div>` : nothing}
      </div>
      ${input ? html`<div part="note" role="alert">${note}</div>` : this.dial()}
      ${this.actions(() => b.cancel(), () => b.accept(), b.canConfirm, toggle)}</div>`;
  }

  /** Hour or minute above the dial, or an input for it. */
  private unit(unit: Unit) {
    const b = this.behavior, name = this.unitName(unit), text = b.state.text[unit];
    if (this.mode !== 'input') {
      const current = b.state.unit === unit;
      return html`<button part="unit ${current ? 'current' : ''}" type="button" aria-label=${`${name}, ${text}`} aria-pressed=${current} ?disabled=${this.disabled}
        @click=${() => b.show(unit)}>${text}</button>`;
    }
    const valid = b.valid(unit) && (!b.draft || !b.beyond(b.draft));
    return html`<div class="typed"><input part="unit" id=${unit} class=${valid ? '' : 'invalid'} inputmode="numeric" autocomplete="off" .value=${text} aria-invalid=${!valid}
        ?disabled=${this.disabled} @input=${(e: Event) => this.onType(unit, e)} @focus=${(e: Event) => (e.target as HTMLInputElement).select()}
        @blur=${() => b.complete(unit)} @keydown=${(e: KeyboardEvent) => this.onUnitKey(unit, e)}>
      <label part="caption" for=${unit}>${name}</label></div>`;
  }

  /** One slider for screen readers and keyboard, for hours or minutes. */
  private dial() {
    const b = this.behavior, { unit, hour, minute } = b.state, { angle, length, x, y } = b.hand;
    const numbers = (kind: string) => html`<div part=${kind}>${b.marks.map((m) => html`<span part="number" class=${m.disabled ? 'disabled' : ''} style="left:${m.x}%;top:${m.y}%">${m.label}</span>`)}</div>`;
    return html`<div part="dial" role="slider" tabindex=${this.disabled ? -1 : 0} aria-label=${this.unitName(unit)} aria-valuemin="0" aria-valuemax=${unit === 'hour' ? 23 : 59}
      aria-valuenow=${unit === 'hour' ? hour : minute} aria-valuetext=${unit === 'hour' ? this.hourName : minute} aria-disabled=${this.disabled ? 'true' : nothing}
      style="--angle:${angle}deg;--length:${length}%;--x:${x}%;--y:${y}%"
      @keydown=${this.onDialKey} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${() => { this.press = undefined; }}>
      ${numbers('numbers')}<span part="track"></span><span part="center"></span><span part="handle"></span>${numbers('covered')}</div>`;
  }
  private unitName(unit: Unit) { return unit === 'hour' ? this.texts.messages.hour : this.texts.messages.minute; }

  private get hourName() {
    const b = this.behavior, { hour } = b.state;
    return b.twelve ? `${hour % 12 || 12} ${b.periods.find((p) => p.value === b.period)!.label}` : String(hour);
  }

  private onType(unit: Unit, e: Event) {
    // The value changes only on OK.
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    this.behavior.type(unit, input.value);
    input.value = this.behavior.state.text[unit];
    if (unit === 'hour' && input.value.length === 2 && this.behavior.valid('hour')) this.renderRoot.querySelector<HTMLElement>('#minute')!.focus();
  }
  private onUnitKey(unit: Unit, e: KeyboardEvent) {
    const step = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[e.key];
    if (e.isComposing || (!step && e.key !== 'Enter')) return;
    e.preventDefault();
    if (step) this.behavior.step(step, unit); else this.behavior.accept();
  }

  private onDialKey(e: KeyboardEvent) {
    const b = this.behavior, { unit } = b.state, far = unit === 'hour' ? 3 : 5;
    const step = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: far, PageDown: -far } as Record<string, number>)[e.key];
    if (this.disabled || (!step && e.key !== 'Enter')) return;
    e.preventDefault();
    if (step) b.step(step); else if (unit === 'hour') b.show('minute'); else b.accept();
  }

  private point(e: PointerEvent, exact: boolean) {
    const r = (e.currentTarget as Element).getBoundingClientRect();
    this.behavior.point((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, exact);
  }
  private onDown(e: PointerEvent) {
    if (e.button || this.disabled) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    this.press = { x: e.clientX, y: e.clientY, moved: false };
    this.point(e, false);
  }
  private onMove(e: PointerEvent) {
    if (!this.press) return;
    this.press.moved ||= Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) > DRAG;
    if (this.press.moved) this.point(e, true);
  }
  /** After the hour come the minutes. */
  private onUp() {
    if (this.press && this.behavior.state.unit === 'hour') this.behavior.show('minute');
    this.press = undefined;
  }
}
