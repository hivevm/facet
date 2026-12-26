/**
 * Binding of the date field: adds the calendar (pickers/calendar) to the common part with the time field. In a design that confirms,
 * the calendar opens in a frame that is beside the field or, in narrow windows, a modal dialog. A renderer adds the look.
 */
import { html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { DateFieldBehavior, type DateFieldState } from './behavior';
import type { CalendarElement } from '../../pickers/calendar/element';
import { DateTimeElement, type PickerIcons } from '../../shared/date-time-element';

export abstract class DateFieldElement extends DateTimeElement<DateFieldState> {
  protected behavior = new DateFieldBehavior((reaction) => this.react(reaction));
  protected abstract readonly icons: PickerIcons;
  protected get action() { return this.texts.messages.chooseDate; }
  protected readonly kind = 'dialog';
  /** Whether a chosen day is a draft until OK, with menus for month and year. From the design. */
  protected readonly confirms: boolean = false;
  /** Media query of the windows in which the calendar opens as a modal dialog. From the design, empty: never. */
  protected readonly narrow: string = '';

  /** Every opening gets a new calendar, at the value. */
  private openings = 0;
  private wasOpen = false;
  /** Whether the calendar gets the focus after the next update. */
  private focusCalendar = false;

  protected blocks() { return !!this.narrow && matchMedia(this.narrow).matches; }

  willUpdate() {
    super.willUpdate();
    const { open } = this.behavior.state;
    if (open && !this.wasOpen) this.openings++;
    this.wasOpen = open;
  }

  updated() {
    super.updated();
    if (!this.focusCalendar || !this.behavior.state.open) return;
    this.focusCalendar = false;
    this.find('picker').focus();
  }

  protected popup() {
    const { value, locale } = this.behavior.state, stop = (e: Event) => e.stopPropagation();
    const done = () => this.find('button').focus();
    const calendar = keyed(this.openings, html`<h5-calendar part="picker" .value=${value} .min=${this.min} .max=${this.max} .locale=${locale}
      ?confirm=${this.confirms} ?modal=${this.modal} ?disabled=${this.disabled} @input=${stop}
      @change=${(e: Event) => { stop(e); this.behavior.pick((e.target as CalendarElement).value); done(); }}
      @cancel=${(e: Event) => { stop(e); this.behavior.close(); done(); }}></h5-calendar>`);
    if (this.confirms) return this.dialog(html`${calendar}`, '', this.modal ? this.texts.messages.selectDate : this.action);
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
