/** Binding of the date field: adds the calendar to the common part with the time field. A renderer adds the look. */
import { html, nothing } from 'lit';
import { DateFieldBehavior, type DateFieldState, type Day } from './behavior';
import { PickerElement } from '../shared/picker-element';

export abstract class DateFieldElement extends PickerElement<DateFieldState> {
  protected behavior = new DateFieldBehavior((reaction) => this.react(reaction));
  protected readonly icon = 'M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z';
  protected readonly action = 'Choose date';
  protected readonly kind = 'dialog';
  /** The focus follows the active day, but not while someone presses the buttons for the month. */
  private follow = false;

  updated() {
    super.updated();
    if (!this.follow) return;
    this.follow = false;
    this.renderRoot.querySelector<HTMLElement>('[part~="day"][tabindex="0"]')?.focus();
  }

  protected popup() {
    const b = this.behavior, { open } = b.state;
    return html`<div part="panel" id="popup" role="dialog" aria-label=${this.action} popover="manual" @mousedown=${this.keepFocus} @keydown=${this.onEscape}>
      <div part="header">
        ${this.month(-1, 'Previous month', 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6z')}
        <span part="title" id="title" aria-live=${open ? 'polite' : nothing}>${b.title}</span>
        ${this.month(1, 'Next month', 'M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z')}
      </div>
      <table part="calendar" role="grid" aria-labelledby="title" @keydown=${this.onGridKey}>
        <thead><tr>${b.weekdays.map(({ short, long }) => html`<th part="weekday" scope="col"><span aria-hidden="true">${short}</span><span class="name">${long}</span></th>`)}</tr></thead>
        <tbody>${b.weeks.map((week) => html`<tr>${week.map((day) => (day ? this.day(day) : html`<td></td>`))}</tr>`)}</tbody>
      </table></div>`;
  }

  private month(step: 1 | -1, name: string, path: string) {
    // Not disabled at the limits: the focus would be lost.
    return html`<button part="month" type="button" aria-label=${name} aria-disabled=${!this.behavior.canMove(step)}
      @click=${() => { if (this.behavior.canMove(step)) this.behavior.moveMonths(step); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${path}></path></svg></button>`;
  }

  private day({ date, day, disabled }: Day) {
    const b = this.behavior, { value, active } = b.state, selected = date === value, today = date === b.today;
    return html`<td role="gridcell" aria-selected=${selected}><button part="day ${selected ? 'selected' : ''} ${today ? 'today' : ''}" type="button"
      tabindex=${date === active ? 0 : -1} aria-label=${b.name(date)} aria-current=${today ? 'date' : nothing} aria-disabled=${disabled}
      @click=${() => { if (!disabled) this.choose(date); }}>${day}</button></td>`;
  }

  private choose(date: string) {
    this.behavior.pick(date);
    this.find('button').focus();
  }

  protected onButton() {
    super.onButton();
    this.follow = this.behavior.state.open;
  }

  protected onKey(e: KeyboardEvent) {
    const { open } = this.behavior.state;
    super.onKey(e);
    if (!open && this.behavior.state.open) this.follow = true;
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
    this.follow = true;
  }

  /** A press beside the buttons must not take the focus out of the calendar. */
  private keepFocus(e: Event) {
    if (!(e.target as Element).closest('button')) e.preventDefault();
  }
}
