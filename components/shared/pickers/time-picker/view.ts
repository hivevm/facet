/**
 * Binding of the time picker: a part of the field that opens it, not an element of its own
 * (ARCH-views-render-into-host). It renders into the shadow root of the field, with keyboard,
 * pointer and ARIA. A clock to press or drag, or two inputs to type in, and Cancel and OK. The look
 * comes from the field's design.
 */
import { html, nothing, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { TimePickerBehavior, type Mode, type TimePickerConfig, type Unit } from './behavior';
import type { Messages } from '../../messages';
import type { Texts } from '../../texts';
import { pickerActions, type PickerButtons } from '../actions';
import { iconOr } from '../../icon';

/** Movement in px from which a press counts as dragging. */
const DRAG = 4;

/**
 * What the design adds: the look of Cancel and OK, which the framework renders
 * (pickers/actions.ts), the icons of the button that switches to the other mode, `clock` and
 * `keyboard`, and whether it opens in a modal dialog.
 */
export interface TimePickerLook {
  modal: boolean;
  buttons: PickerButtons;
  icons: { clock: unknown; keyboard: unknown };
}

export interface TimePickerHost extends ReactiveControllerHost {
  readonly renderRoot: HTMLElement | DocumentFragment;
}

/** What the field gets: the confirmed time, or the end without one. */
export interface TimePickerCallbacks {
  change(value: string): void;
  cancel(): void;
}

export class TimePickerView implements ReactiveController {
  /** How it starts: with the dial or with inputs. People can switch. Stays for the next opening. */
  mode: Mode = 'dial';
  protected behavior: TimePickerBehavior;
  /** Every opening gets a new picker, at the value. */
  private openings = 0;
  /** Whether the picker has not yet taken the value and the limits. */
  private fresh = true;
  /** While the picker takes them, during the render: no further update. */
  private quiet = false;
  /** What gets the focus after the next update. */
  private follow = '';
  /** Where the current press on the dial started, and whether it became dragging. */
  private press?: { x: number; y: number; moved: boolean };

  /** now: for tests, the current time. */
  constructor(private host: TimePickerHost, private texts: Texts, private callbacks: TimePickerCallbacks, private now?: () => Date) {
    this.behavior = this.create();
    host.addController(this);
  }

  private create() {
    return new TimePickerBehavior((reaction) => {
      if (!this.quiet) this.host.requestUpdate();
      if (reaction === 'change') this.callbacks.change(this.behavior.state.value);
      else if (reaction === 'cancel') this.callbacks.cancel();
    }, this.now);
  }

  /** Whether it was open before. */
  get used() { return this.openings > 0; }

  /** A new picker at the value of the field, starting in mode. */
  open(mode: Mode) {
    this.behavior = this.create();
    this.mode = mode;
    this.openings++;
    this.fresh = true;
  }

  /** The focus goes to the dial, or to the input of the hour. */
  focus() { this.find(this.first)?.focus(); }

  hostUpdated() {
    if (this.follow) this.find(this.follow)?.focus();
    this.follow = '';
  }

  private find(selector: string) { return this.host.renderRoot.querySelector<HTMLElement>(selector); }
  private get first() { return this.mode === 'input' ? '#hour' : '[part="dial"]'; }

  /** modal: whether it is shown as a modal dialog, with another layout in low windows. */
  render(config: TimePickerConfig, modal: boolean, look: TimePickerLook): TemplateResult {
    const b = this.behavior, s = b.state;
    if (this.fresh || (Object.keys(config) as (keyof TimePickerConfig)[]).some((key) => s[key] !== config[key])) {
      this.quiet = true;
      try { b.configure(config); if (this.fresh) b.start(); } finally { this.quiet = false; }
      this.fresh = false;
    }
    const input = this.mode === 'input', note = input && b.draft ? this.texts.problem(b.beyond(b.draft)) : '', m = this.texts.messages;
    const toggle = () => { this.mode = input ? 'dial' : 'input'; this.follow = this.first; this.host.requestUpdate(); };
    return keyed(this.openings, html`<div part="picker" class="${input ? 'input' : 'dial'} ${modal ? 'modal' : ''} ${config.disabled ? 'disabled' : ''}">
      <div part="headline" id="name">${input ? m.enterTime : m.selectTime}</div>
      <div part="clock" class=${b.twelve ? 'twelve' : ''}>
        <div class="units">${this.unit('hour', config.disabled)}<span part="separator" aria-hidden="true">:</span>${this.unit('minute', config.disabled)}</div>
        ${b.twelve ? html`<div part="periods" role="group" aria-label=${m.halfOfDay}>${b.periods.map(({ value, label }) => html`
          <button part="period ${value === b.period ? 'current' : ''}" type="button" aria-pressed=${value === b.period} ?disabled=${config.disabled || !b.hasPeriod(value)}
            @click=${() => b.setPeriod(value)}>${label}</button>`)}</div>` : nothing}
      </div>
      ${input ? html`<div part="note" role="alert">${note}</div>` : this.dial(config.disabled)}
      ${pickerActions(m, look.buttons, () => b.cancel(), () => b.accept(), b.canConfirm, html`<h5-icon-button part="mode" aria-label=${input ? m.useClock : m.typeTime} ?disabled=${config.disabled} @click=${toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${input ? iconOr(look.icons.clock, '◷') : iconOr(look.icons.keyboard, '⌨')}</svg></h5-icon-button>`)}</div>`) as TemplateResult;
  }

  /** Hour or minute above the dial, or an input for it. */
  private unit(unit: Unit, disabled: boolean) {
    const b = this.behavior, name = this.unitName(unit), text = b.state.text[unit];
    if (this.mode !== 'input') {
      const current = b.state.unit === unit;
      return html`<button part="unit ${current ? 'current' : ''}" type="button" aria-label=${`${name}, ${text}`} aria-pressed=${current} ?disabled=${disabled}
        @click=${() => b.show(unit)}>${text}</button>`;
    }
    const valid = b.valid(unit) && (!b.draft || !b.beyond(b.draft));
    return html`<div class="typed"><input part="unit" id=${unit} class=${valid ? '' : 'invalid'} inputmode="numeric" autocomplete="off" .value=${text} aria-invalid=${!valid}
        ?disabled=${disabled} @input=${(e: Event) => this.onType(unit, e)} @change=${(e: Event) => e.stopPropagation()}
        @focus=${(e: Event) => (e.target as HTMLInputElement).select()} @blur=${() => b.complete(unit)} @keydown=${(e: KeyboardEvent) => this.onUnitKey(unit, e)}>
      <label part="caption" for=${unit}>${name}</label></div>`;
  }

  /** One slider for screen readers and keyboard, for hours or minutes. */
  private dial(disabled: boolean) {
    const b = this.behavior, { unit, hour, minute } = b.state, { angle, length, x, y } = b.hand;
    const numbers = (kind: string) => html`<div part=${kind}>${b.marks.map((m) => html`<span part="number" class=${m.disabled ? 'disabled' : ''} style="left:${m.x}%;top:${m.y}%">${m.label}</span>`)}</div>`;
    return html`<div part="dial" role="slider" tabindex=${disabled ? -1 : 0} aria-label=${this.unitName(unit)} aria-valuemin="0" aria-valuemax=${unit === 'hour' ? 23 : 59}
      aria-valuenow=${unit === 'hour' ? hour : minute} aria-valuetext=${unit === 'hour' ? this.hourName : minute} aria-disabled=${disabled ? 'true' : nothing}
      style="--angle:${angle}deg;--length:${length}%;--x:${x}%;--y:${y}%"
      @keydown=${(e: KeyboardEvent) => this.onDialKey(e, disabled)} @pointerdown=${(e: PointerEvent) => this.onDown(e, disabled)}
      @pointermove=${(e: PointerEvent) => this.onMove(e)} @pointerup=${() => this.onUp()} @pointercancel=${() => { this.press = undefined; }}>
      ${numbers('numbers')}<span part="track"></span><span part="center"></span><span part="handle"></span>${numbers('covered')}</div>`;
  }
  private unitName(unit: Unit) { return unit === 'hour' ? this.texts.messages.hour : this.texts.messages.minute; }

  private get hourName() {
    const b = this.behavior, { hour } = b.state;
    return b.twelve ? `${hour % 12 || 12} ${b.periods.find((p) => p.value === b.period)!.label}` : String(hour);
  }

  private onType(unit: Unit, e: Event) {
    // The value of the field changes only on OK.
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    this.behavior.type(unit, input.value);
    input.value = this.behavior.state.text[unit];
    if (unit === 'hour' && input.value.length === 2 && this.behavior.valid('hour')) this.find('#minute')!.focus();
  }
  private onUnitKey(unit: Unit, e: KeyboardEvent) {
    const step = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[e.key];
    if (e.isComposing || (!step && e.key !== 'Enter')) return;
    e.preventDefault();
    if (step) this.behavior.step(step, unit); else this.behavior.accept();
  }

  private onDialKey(e: KeyboardEvent, disabled: boolean) {
    const b = this.behavior, { unit } = b.state, far = unit === 'hour' ? 3 : 5;
    const step = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: far, PageDown: -far } as Record<string, number>)[e.key];
    if (disabled || (!step && e.key !== 'Enter')) return;
    e.preventDefault();
    if (step) b.step(step); else if (unit === 'hour') b.show('minute'); else b.accept();
  }

  private point(e: PointerEvent, exact: boolean) {
    const r = (e.currentTarget as Element).getBoundingClientRect();
    this.behavior.point((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, exact);
  }
  private onDown(e: PointerEvent, disabled: boolean) {
    if (e.button || disabled) return;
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
