/** Time field that opens a modal dialog, with a clock to press or drag, or two inputs to type in. */
import { html, nothing, type PropertyDeclarations, type TemplateResult } from 'lit';
import { TimeFieldBehavior, type TimeFieldState } from './behavior';
import { ClockBehavior, type Unit } from './clock';
import { DateTimeElement } from '../../shared/date-time-element';

/** Movement in px from which a press counts as dragging. */
const DRAG = 4;

export abstract class TimeDialogElement extends DateTimeElement<TimeFieldState> {
  static properties: PropertyDeclarations = { mode: {}, step: { type: Number } };
  /** How the dialog starts: with the dial or with inputs. People can switch. */
  declare mode: 'dial' | 'input';
  /** Only for designs that suggest times in a list. The dialog offers every minute. */
  declare step: number;

  protected behavior = new TimeFieldBehavior((reaction) => this.react(reaction));
  protected get action() { return this.texts.messages.chooseTime; }
  protected readonly kind = 'dialog';

  private clock = new ClockBehavior(() => this.requestUpdate());
  private wasOpen = false;
  /** What gets the focus after the next update. */
  private follow = '';
  /** Where the current press on the dial started, and whether it became dragging. */
  private press?: { x: number; y: number; moved: boolean };

  constructor(variant: TimeDialogElement['variant']) {
    super(variant);
    this.mode = 'dial';
    this.step = 30;
  }

  /** Buttons to cancel and confirm, and to switch to the other mode, with the design of the renderer. */
  protected abstract actions(cancel: () => void, confirm: () => void, canConfirm: boolean, toggle: () => void): TemplateResult;

  protected config() { return { ...super.config(), step: 1 }; }
  protected blocks() { return true; }

  willUpdate() {
    super.willUpdate();
    // Until it opens, the clock follows the field.
    if (!this.behavior.state.open) this.clock.start(this.behavior.start, this.behavior.state);
    else if (!this.wasOpen) this.follow = this.first;
    this.wasOpen = this.behavior.state.open;
  }

  updated() {
    super.updated();
    if (this.follow) this.renderRoot.querySelector<HTMLElement>(this.follow)?.focus();
    this.follow = '';
  }

  private get first() { return this.mode === 'input' ? '#hour' : '[part="dial"]'; }

  protected popup() {
    const { clock } = this, input = this.mode === 'input', note = input && clock.value ? this.texts.problem(this.behavior.beyond(clock.value)) : '', m = this.texts.messages;
    const toggle = () => { this.mode = input ? 'dial' : 'input'; this.follow = this.first; };
    return this.dialog(html`<div class="layout ${input ? 'input' : 'dial'}">
      <div part="headline" id="name">${input ? m.enterTime : m.selectTime}</div>
      <div part="clock" class=${clock.twelve ? 'twelve' : ''}>
        <div class="units">${this.unit('hour')}<span part="separator" aria-hidden="true">:</span>${this.unit('minute')}</div>
        ${clock.twelve ? html`<div part="periods" role="group" aria-label=${m.halfOfDay}>${clock.periods.map(({ value, label }) => html`
          <button part="period ${value === clock.period ? 'current' : ''}" type="button" aria-pressed=${value === clock.period} ?disabled=${!clock.hasPeriod(value)}
            @click=${() => clock.setPeriod(value)}>${label}</button>`)}</div>` : nothing}
      </div>
      ${input ? html`<div part="note" role="alert">${note}</div>` : this.dial()}
      ${this.actions(() => this.behavior.close(), this.confirm, clock.allowed, toggle)}</div>`, 'name');
  }

  private confirm = () => { if (this.clock.allowed) this.behavior.confirm(this.clock.value); };

  /** Hour or minute above the dial, or an input for it. */
  private unit(unit: Unit) {
    const { clock } = this, name = this.unitName(unit), text = clock.state.text[unit];
    if (this.mode !== 'input') {
      const current = clock.state.unit === unit;
      return html`<button part="unit ${current ? 'current' : ''}" type="button" aria-label=${`${name}, ${text}`} aria-pressed=${current} @click=${() => clock.show(unit)}>${text}</button>`;
    }
    const valid = clock.valid(unit) && (!clock.value || clock.allowed);
    return html`<div class="typed"><input part="unit" id=${unit} class=${valid ? '' : 'invalid'} inputmode="numeric" autocomplete="off" .value=${text} aria-invalid=${!valid}
        @input=${(e: Event) => this.onType(unit, e.target as HTMLInputElement)} @focus=${(e: Event) => (e.target as HTMLInputElement).select()}
        @blur=${() => clock.complete(unit)} @keydown=${(e: KeyboardEvent) => this.onUnitKey(unit, e)}>
      <label part="caption" for=${unit}>${name}</label></div>`;
  }

  /** One slider for screen readers and keyboard, for hours or minutes. */
  private dial() {
    const { clock } = this, { unit, hour, minute } = clock.state, { angle, length, x, y } = clock.hand;
    const numbers = (kind: string) => html`<div part=${kind}>${clock.marks.map((m) => html`<span part="number" class=${m.disabled ? 'disabled' : ''} style="left:${m.x}%;top:${m.y}%">${m.label}</span>`)}</div>`;
    return html`<div part="dial" role="slider" tabindex="0" aria-label=${this.unitName(unit)} aria-valuemin="0" aria-valuemax=${unit === 'hour' ? 23 : 59}
      aria-valuenow=${unit === 'hour' ? hour : minute} aria-valuetext=${unit === 'hour' ? this.hourName : minute} style="--angle:${angle}deg;--length:${length}%;--x:${x}%;--y:${y}%"
      @keydown=${this.onDialKey} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${() => { this.press = undefined; }}>
      ${numbers('numbers')}<span part="track"></span><span part="center"></span><span part="handle"></span>${numbers('covered')}</div>`;
  }
  private unitName(unit: Unit) { return unit === 'hour' ? this.texts.messages.hour : this.texts.messages.minute; }

  private get hourName() {
    const { clock } = this, { hour } = clock.state;
    return clock.twelve ? `${hour % 12 || 12} ${clock.periods.find((p) => p.value === clock.period)!.label}` : String(hour);
  }

  private onType(unit: Unit, input: HTMLInputElement) {
    this.clock.type(unit, input.value);
    input.value = this.clock.state.text[unit];
    if (unit === 'hour' && input.value.length === 2 && this.clock.valid('hour')) this.renderRoot.querySelector<HTMLElement>('#minute')!.focus();
  }
  private onUnitKey(unit: Unit, e: KeyboardEvent) {
    const step = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[e.key];
    if (e.isComposing || (!step && e.key !== 'Enter')) return;
    e.preventDefault();
    if (step) this.clock.step(step, unit); else this.confirm();
  }

  private onDialKey(e: KeyboardEvent) {
    const { clock } = this, { unit } = clock.state, far = unit === 'hour' ? 3 : 5;
    const step = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: far, PageDown: -far } as Record<string, number>)[e.key];
    if (!step && e.key !== 'Enter') return;
    e.preventDefault();
    if (step) clock.step(step); else if (unit === 'hour') clock.show('minute'); else this.confirm();
  }

  private point(e: PointerEvent, exact: boolean) {
    const r = (e.currentTarget as Element).getBoundingClientRect();
    this.clock.point((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, exact);
  }
  private onDown(e: PointerEvent) {
    if (e.button) return;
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
    if (this.press && this.clock.state.unit === 'hour') this.clock.show('minute');
    this.press = undefined;
  }
}
