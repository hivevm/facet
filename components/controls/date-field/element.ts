/** Binding of the date field: adds the calendar to the common part with the time field. A press on a day chooses it. With confirmation: dialog.ts. A renderer adds the look. */
import { html, nothing, type SVGTemplateResult, type TemplateResult } from 'lit';
import { DateFieldBehavior, type DateFieldState, type Day } from './behavior';
import { DateTimeElement, type PickerIcons } from '../../shared/date-time-element';

/** The day that the keyboard is on. */
export const DAY = '[part~="day"][tabindex="0"]';

/** Icons of the design, in a box of 24 × 24. previous and next: buttons to the month or year before and after. */
export interface DateFieldIcons extends PickerIcons { previous: SVGTemplateResult; next: SVGTemplateResult }

export abstract class DateFieldElement extends DateTimeElement<DateFieldState> {
  protected behavior = new DateFieldBehavior((reaction) => this.react(reaction));
  protected abstract readonly icons: DateFieldIcons;
  protected get action() { return this.texts.messages.chooseDate; }
  protected readonly kind = 'dialog';
  /** What gets the focus after the next update. It follows the active day, but not while someone presses the buttons for the month. */
  protected follow = '';

  updated() {
    super.updated();
    if (!this.follow) return;
    this.renderRoot.querySelector<HTMLElement>(this.follow)?.focus();
    this.follow = '';
  }

  protected popup(): TemplateResult {
    const b = this.behavior, { open } = b.state, m = this.texts.messages;
    return html`<div part="panel" id="popup" role="dialog" aria-label=${this.action} popover="manual" @mousedown=${this.keepFocus} @keydown=${this.onEscape}>
      <div part="header">
        ${this.page(-1, m.previousMonth)}
        <span part="title" id="title" aria-live=${open ? 'polite' : nothing}>${b.title}</span>
        ${this.page(1, m.nextMonth)}
      </div>
      ${this.calendar(b.state.value)}</div>`;
  }

  /** Days of the shown month. outside: also those of the months before and after in the same weeks. */
  protected calendar(selected: string, outside = false) {
    const b = this.behavior;
    return html`<table part="calendar" role="grid" aria-labelledby="title" @keydown=${this.onGridKey}>
        <thead><tr>${b.weekdays.map(({ short, long }) => html`<th part="weekday" scope="col"><span aria-hidden="true">${short}</span><span class="name">${long}</span></th>`)}</tr></thead>
        <tbody>${b.weeks.map((week) => html`<tr>${week.map((day) => (day && (outside || !day.outside) ? this.day(day, day.date === selected) : html`<td></td>`))}</tr>`)}</tbody>
      </table>`;
  }

  /** Button to the previous (-1) or next (1) month, or year (-12, 12). */
  protected page(months: number, name: string) {
    const icon = months < 0 ? this.icons.previous : this.icons.next;
    // Not disabled at the limits: the focus would be lost.
    return html`<button part="month" type="button" aria-label=${name} aria-disabled=${!this.behavior.canMove(months)}
      @click=${() => { if (this.behavior.canMove(months)) this.behavior.moveMonths(months); }}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`;
  }

  private day({ date, day, disabled, outside }: Day, selected: boolean) {
    const b = this.behavior, { active } = b.state, today = date === b.today;
    return html`<td role="gridcell" aria-selected=${selected}><button part="day ${selected ? 'selected' : ''} ${today ? 'today' : ''} ${outside ? 'outside' : ''}" type="button"
      tabindex=${date === active ? 0 : -1} aria-label=${b.name(date)} aria-current=${today ? 'date' : nothing} aria-disabled=${disabled}
      @click=${() => { if (!disabled) this.press(date); }}>${day}</button></td>`;
  }

  /** Press on a day. */
  protected press(date: string) {
    this.behavior.pick(date);
    this.find('button').focus();
  }

  protected onButton() {
    super.onButton();
    if (this.behavior.state.open) this.follow = DAY;
  }

  protected onKey(e: KeyboardEvent) {
    const { open } = this.behavior.state;
    super.onKey(e);
    if (!open && this.behavior.state.open) this.follow = DAY;
  }

  protected onEscape(e: KeyboardEvent) {
    const { open } = this.behavior.state;
    super.onEscape(e);
    if (open && !this.behavior.state.open) this.find('button').focus();
  }

  private onGridKey(e: KeyboardEvent) {
    const b = this.behavior;
    const keys: Record<string, () => void> = {
      ArrowRight: () => b.move(1), ArrowLeft: () => b.move(-1), ArrowDown: () => b.move(7), ArrowUp: () => b.move(-7),
      Home: () => b.moveInWeek(-1), End: () => b.moveInWeek(1),
      PageDown: () => b.moveMonths(e.shiftKey ? 12 : 1), PageUp: () => b.moveMonths(e.shiftKey ? -12 : -1),
    };
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    keys[e.key]!();
    this.follow = DAY;
  }

  /** A press beside the buttons must not take the focus out of the calendar. */
  protected keepFocus(e: Event) {
    if (!(e.target as Element).closest('button, [part~="actions"]')) e.preventDefault();
  }
}
