/**
 * Binding of the time field: adds to the common part with the date field the time picker
 * (shared/pickers/time-picker/view.ts), in a modal dialog or in a frame beside the field. Which
 * one: the option `modal` of the design. The entry of the installed design draws it, with its icons
 * and the look of Cancel and OK, option `buttons`; without one, it renders headless.
 */
import { type PropertyDeclarations } from 'lit';
import { FieldTimeBehavior, type FieldTimeState } from './behavior';
import { TimePickerView, type TimePickerLook } from '../../shared/pickers/time-picker/view';
import { headlessPickerButtons, type PickerButtons } from '../../shared/pickers/actions';
import { DateTimeElement } from '../../shared/date-time-element';
import { fieldTimeHeadless } from './frame';
import type { DesignIcon, DesignOption } from '../../shared/design';

export abstract class FieldTimeElement extends DateTimeElement<FieldTimeState> {
  protected static readonly component = 'field-time';
  declare protected readonly designIcon: DesignIcon<'field-time'>;
  declare protected readonly option: DesignOption<'field-time'>;
  /** Without a design: the headless time field. An entry of the installed design replaces it. */
  static styles = fieldTimeHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  static properties: PropertyDeclarations = { mode: {} };
  /** How the time picker starts, with the dial or with inputs. */
  declare mode: 'dial' | 'input';

  protected behavior = new FieldTimeBehavior((reaction) => this.react(reaction));
  /** The look of the time picker, and whether it opens in a modal dialog. From the design. */
  protected get timePicker(): TimePickerLook {
    return {
      modal: this.option('modal', false), buttons: this.option('buttons', headlessPickerButtons),
      icons: { clock: this.designIcon('clock'), keyboard: this.designIcon('keyboard') },
    };
  }
  private clock = new TimePickerView(this, this.texts, {
    change: (value) => this.behavior.confirm(value),
    cancel: () => this.behavior.close(),
  });
  protected get action() { return this.texts.messages.chooseTime; }

  private wasOpen = false;
  /** Whether the time picker gets the focus after the next update: when it opens. */
  private focusPicker = false;

  constructor() {
    super();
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

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-time': { defaults: 'variant'; icons: 'open' | 'clear' | 'clock' | 'keyboard'; options: { modal: boolean; buttons: PickerButtons } };
  }
}
