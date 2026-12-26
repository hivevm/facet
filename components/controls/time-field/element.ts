/**
 * Binding of the time field: adds to the common part with the date field either the time picker (shared/pickers/time-picker/view.ts) in a modal dialog,
 * or a list of suggestions in which the focus stays in the input. Which one: from the design. A renderer adds the look.
 */
import { html, type PropertyDeclarations } from 'lit';
import { TimeFieldBehavior, type TimeFieldState } from './behavior';
import { TimePickerView, type TimePickerLook } from '../../shared/pickers/time-picker/view';
import { optionList } from '../../shared/pickers/option-list/view';
import { DateTimeElement } from '../../shared/date-time-element';
import { reveal } from '../../shared/reveal';

export abstract class TimeFieldElement extends DateTimeElement<TimeFieldState> {
  static properties: PropertyDeclarations = { mode: {}, step: { type: Number } };
  /** Only for designs with the time picker: how it starts, with the dial or with inputs. */
  declare mode: 'dial' | 'input';
  /** Only for designs with a list: minutes between two suggestions. Other times can still be typed. */
  declare step: number;

  protected behavior = new TimeFieldBehavior((reaction) => this.react(reaction));
  /** The look of the time picker, if the time is chosen on it in a modal dialog. Without: in a list of suggestions. From the design. */
  protected readonly timePicker?: TimePickerLook;
  private get picker() { return !!this.timePicker; }
  private clock = new TimePickerView(this, this.texts, {
    change: (value) => this.behavior.confirm(value),
    cancel: () => this.behavior.close(),
  });
  protected get action() { return this.picker ? this.texts.messages.chooseTime : this.texts.messages.showTimes; }
  /** The list: the focus stays in the input, the active suggestion is announced through it. */
  protected get kind() { return this.picker ? 'dialog' as const : 'listbox' as const; }

  private wasOpen = false;
  /** Whether the time picker gets the focus after the next update: when it opens. */
  private focusPicker = false;

  constructor(variant: TimeFieldElement['variant']) {
    super(variant);
    this.mode = 'dial';
    this.step = 30;
  }

  /** The time picker offers every minute. */
  protected config() { return { ...super.config(), step: this.picker ? 1 : this.step }; }
  protected blocks() { return this.picker; }
  protected active() {
    const { open, active } = this.behavior.state;
    return !this.picker && open && active >= 0 ? `option-${active}` : undefined;
  }

  willUpdate() {
    super.willUpdate();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen && this.picker) {
      // The mode that was used last stays for the next time.
      if (this.clock.used) this.mode = this.clock.mode;
      this.clock.open(this.mode);
      this.focusPicker = true;
    }
    this.wasOpen = open;
  }

  updated() {
    super.updated();
    const { open, active } = this.behavior.state;
    if (!open) return;
    if (!this.picker) reveal(this.find('menu'), this.renderRoot.querySelector<HTMLElement>(`#option-${active}`));
    else if (this.focusPicker) this.clock.focus();
    this.focusPicker = false;
  }

  protected popup() { return this.picker ? this.dial() : this.list(); }

  private dial() {
    const { value, locale } = this.behavior.state, { min, max, disabled } = this;
    return this.dialog(this.clock.render({ value, min, max, locale, disabled }, this.modal, this.timePicker!), '', this.texts.messages.selectTime);
  }

  /** The list: the focus stays in the input, which names the active time. */
  private list() {
    const b = this.behavior, { value, active } = b.state, times = b.times;
    const options = times.map((t) => ({ value: t, label: b.label(t), group: '', disabled: false }));
    return html`<div part="menu" id="popup" role="listbox" aria-label=${this.label || this.texts.messages.time} popover="manual" @mousedown=${(e: Event) => e.preventDefault()}>
      ${optionList({ options, visible: times.map((_, i) => i), active, isSelected: (i) => times[i] === value, select: (i) => b.pick(i) })}</div>`;
  }

  protected onButton() {
    super.onButton();
    if (!this.picker) this.find('input').focus();
  }

  protected onKey(e: KeyboardEvent) {
    const b = this.behavior, { open } = b.state;
    const keys: Record<string, () => void> = {
      ArrowDown: () => b.move(1), ArrowUp: () => b.move(-1), PageDown: () => b.move(10), PageUp: () => b.move(-10), Enter: () => b.pick(),
    };
    if (this.picker || !open || e.isComposing || !Object.hasOwn(keys, e.key)) return super.onKey(e);
    e.preventDefault();
    keys[e.key]!();
  }
}
