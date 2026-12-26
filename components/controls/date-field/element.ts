/**
 * Binding of the date field: adds the calendar (shared/pickers/calendar/view.ts) to the common part with the time field. In a design that confirms,
 * the calendar opens in a frame that is beside the field or, in narrow windows, a modal dialog. A renderer adds the look.
 */
import { html } from 'lit';
import { DateFieldBehavior, type DateFieldState } from './behavior';
import { CalendarView, type CalendarLook } from '../../shared/pickers/calendar/view';
import { DateTimeElement, type PickerIcons } from '../../shared/date-time-element';

export abstract class DateFieldElement extends DateTimeElement<DateFieldState> {
  protected behavior = new DateFieldBehavior((reaction) => this.react(reaction));
  protected abstract readonly icons: PickerIcons;
  protected get action() { return this.texts.messages.chooseDate; }
  protected readonly kind = 'dialog';
  /** The look of the calendar, and whether a chosen day is a draft until OK, with menus for month and year. From the design. */
  protected abstract readonly calendar: CalendarLook;
  /** Media query of the windows in which the calendar opens as a modal dialog. From the design, empty: never. */
  protected readonly narrow: string = '';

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
    const calendar = this.picker.render({ value, start: '', end: '', range: false, confirm: true, min, max, locale, disabled }, this.modal, this.calendar);
    if (this.calendar.confirms) return this.dialog(html`${calendar}`, '', this.modal ? this.texts.messages.selectDate : this.action);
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

  protected onEscape(e: KeyboardEvent) {
    const { open } = this.behavior.state;
    super.onEscape(e);
    if (open && !this.behavior.state.open) this.find('button').focus();
  }
}
