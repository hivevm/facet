/**
 * Binding of the time field: adds to the common part with the date field the time picker (shared/pickers/time-picker/view.ts),
 * in a modal dialog or in a frame beside the field. Which one: from the design. A renderer adds the look.
 */
import { type PropertyDeclarations } from 'lit';
import { TimeFieldBehavior, type TimeFieldState } from './behavior';
import { TimePickerView, type TimePickerLook } from '../../shared/pickers/time-picker/view';
import { DateTimeElement } from '../../shared/date-time-element';

export abstract class TimeFieldElement extends DateTimeElement<TimeFieldState> {
  static properties: PropertyDeclarations = { mode: {} };
  /** How the time picker starts, with the dial or with inputs. */
  declare mode: 'dial' | 'input';

  protected behavior = new TimeFieldBehavior((reaction) => this.react(reaction));
  /** The look of the time picker, and whether it opens in a modal dialog. From the design. */
  protected abstract readonly timePicker: TimePickerLook;
  private clock = new TimePickerView(this, this.texts, {
    change: (value) => this.behavior.confirm(value),
    cancel: () => this.behavior.close(),
  });
  protected get action() { return this.texts.messages.chooseTime; }
  protected readonly kind = 'dialog' as const;

  private wasOpen = false;
  /** Whether the time picker gets the focus after the next update: when it opens. */
  private focusPicker = false;

  constructor(variant: TimeFieldElement['variant']) {
    super(variant);
    this.mode = 'dial';
  }

  protected blocks() { return this.timePicker.modal; }

  willUpdate() {
    super.willUpdate();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen) {
      // The mode that was used last stays for the next time.
      if (this.clock.used) this.mode = this.clock.mode;
      this.clock.open(this.mode);
      this.focusPicker = true;
    }
    this.wasOpen = open;
  }

  updated() {
    super.updated();
    if (this.behavior.state.open && this.focusPicker) this.clock.focus();
    this.focusPicker = false;
  }

  protected popup() {
    const { value, locale } = this.behavior.state, { min, max, disabled } = this;
    return this.dialog(this.clock.render({ value, min, max, locale, disabled }, this.modal, this.timePicker), '', this.texts.messages.selectTime);
  }
}
