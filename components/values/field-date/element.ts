/**
 * Binding of the date field: adds the calendar (shared/pickers/calendar/view.ts) to the common part
 * with the time field. In a design that confirms, the calendar opens in a frame that is beside the
 * field or, in narrow windows, a modal dialog: the options `confirms` and `narrow` of the design.
 * The entry of the installed design draws it, with its icons and the look of Cancel and OK, option
 * `buttons`; without one, it renders headless.
 */
import { html } from 'lit';
import { FieldDateBehavior, type FieldDateState } from './behavior';
import { CalendarView, type CalendarLook } from '../../shared/pickers/calendar/view';
import { headlessPickerButtons, type PickerButtons } from '../../shared/pickers/actions';
import { DateTimeElement } from '../../shared/date-time-element';
import { fieldDateHeadless } from './frame';
import type { DesignIcon, DesignOption } from '../../shared/design';

export abstract class FieldDateElement extends DateTimeElement<FieldDateState> {
  protected static readonly component = 'field-date';
  declare protected readonly designIcon: DesignIcon<'field-date'>;
  declare protected readonly option: DesignOption<'field-date'>;
  /** Without a design: the headless date field. An entry of the installed design replaces it. */
  static styles = fieldDateHeadless;
  /** The variant headless; a design gives its own (DSGN-designs-share-one-interface §3). */
  protected static readonly defaults = { variant: 'outlined' };
  protected behavior = new FieldDateBehavior((reaction) => this.react(reaction));
  protected get action() { return this.texts.messages.chooseDate; }
  /**
   * The look of the calendar, and whether a chosen day is a draft until OK, with menus for month
   * and year. From the design; headless, a day is taken at once.
   */
  protected get calendar(): CalendarLook {
    return {
      icons: { previous: this.designIcon('previous'), next: this.designIcon('next'), menu: this.designIcon('menu'), chosen: this.designIcon('chosen') },
      confirms: this.option('confirms', false), buttons: this.option('buttons', headlessPickerButtons),
    };
  }
  /**
   * Media query of the windows in which the calendar opens as a modal dialog. From the design,
   * empty: never.
   */
  protected get narrow() { return this.option('narrow', ''); }

  private picker = new CalendarView(this, this.texts, {
    change: ({ value }) => { this.behavior.pick(value); this.find('button').focus(); },
    cancel: () => { this.behavior.close(); this.find('button').focus(); },
  });
  private wasOpen = false;
  /** Whether the calendar gets the focus after the next update. */
  private focusCalendar = false;

  protected blocks() { return !!this.narrow && matchMedia(this.narrow).matches; }

  willUpdate() {
    super.willUpdate();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen) this.picker.open();
    this.wasOpen = open;
  }

  updated() {
    super.updated();
    if (!this.focusCalendar || !this.behavior.state.open) return;
    this.focusCalendar = false;
    this.picker.focus();
  }

  protected popup() {
    const { value, locale } = this.behavior.state, { min, max, disabled } = this;
    const look = this.calendar;
    const calendar = this.picker.render({ value, start: '', end: '', range: false, confirm: true, min, max, locale, disabled }, this.modal, look);
    if (look.confirms) return this.dialog(html`${calendar}`, '', this.modal ? this.texts.messages.selectDate : this.action);
    return html`<div part="panel" id="popup" role="dialog" aria-label=${this.action} popover="manual" @keydown=${this.onEscape}>${calendar}</div>`;
  }

  protected onButton() {
    super.onButton();
    if (this.behavior.state.open) this.focusCalendar = true;
  }

  protected onKey(e: KeyboardEvent) {
    const { open } = this.behavior.state;
    super.onKey(e);
    if (!open && this.behavior.state.open) this.focusCalendar = true;
  }
}

// What a design may give this component (ARCH-design-entry-shape §2).
declare module '../../shared/design' {
  interface Components {
    'field-date': { defaults: 'variant'; icons: 'open' | 'clear' | 'previous' | 'next' | 'menu' | 'chosen'; options: { confirms: boolean; narrow: string; buttons: PickerButtons } };
  }
}
