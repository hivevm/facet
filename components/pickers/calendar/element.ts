/**
 * Binding of the calendar: properties, events, keyboard, ARIA and the markup that carries them. A renderer adds the look.
 * Plain: the days of a month. With confirm: menus for month and year, and Cancel and OK; with modal the layout of a dialog.
 */
import { html, nothing, type PropertyDeclarations, type SVGTemplateResult, type TemplateResult } from 'lit';
import { CalendarBehavior, type CalendarConfig, type Choice, type Day, type Reaction, type View } from './behavior';
import { PickerElement } from '../../shared/picker-element';

/** Icons of the design, in a box of 24 × 24. previous and next: to the month or year before and after. menu: on the buttons for month and year, chosen: at the selected month or year. */
export interface CalendarIcons { previous: SVGTemplateResult; next: SVGTemplateResult; menu: SVGTemplateResult; chosen: SVGTemplateResult }

/** The day that the keyboard is on. */
export const DAY = '[part~="day"][tabindex="0"]';
/** Selected entry of the list of months or years. */
const SELECTED = '[part~="chosen"]';

export abstract class CalendarElement extends PickerElement {
  static properties: PropertyDeclarations = {
    start: {},
    end: {},
    range: { type: Boolean },
    confirm: { type: Boolean },
    modal: { type: Boolean, reflect: true },
  };
  /** With range: first and last day, yyyy-mm-dd. */
  declare start: string;
  declare end: string;
  /** Chooses a start and an end. The first day pressed is the start, the second the end. */
  declare range: boolean;
  /** A chosen day is a draft until OK. Not with range. */
  declare confirm: boolean;
  /** Set by the field when it shows the calendar as a modal dialog: a headline, the years in a grid. */
  declare modal: boolean;

  /** Icons of the design, see CalendarIcons. */
  protected abstract readonly icons: CalendarIcons;
  /** Whether the design confirms a choice at all. Without, confirm has no effect. */
  protected readonly confirms: boolean = true;
  /** Buttons to cancel and confirm, with the design of the renderer. */
  protected abstract actions(cancel: () => void, confirm: () => void, canConfirm: boolean): TemplateResult;

  protected behavior: CalendarBehavior;
  /** What gets the focus after the next update. */
  protected follow = '';

  /** now: for tests, the current time. */
  constructor(now?: () => Date) {
    super();
    this.start = '';
    this.end = '';
    this.range = false;
    this.confirm = false;
    this.modal = false;
    this.behavior = new CalendarBehavior((reaction) => this.react(reaction), now);
  }

  /** The focus goes to the day that the keyboard is on. */
  focus(options?: FocusOptions) {
    this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(DAY)?.focus(options));
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    const { value, start, end } = this.behavior.state;
    Object.assign(this, { value, start, end });
    this.requestUpdate();
    this.emit(reaction);
  }

  willUpdate() {
    const { value, start, end, range, disabled, min, max } = this;
    const config: Partial<CalendarConfig> = { value, start, end, range, confirm: this.confirm && this.confirms && !range, min, max, disabled, locale: this.locale || this.texts.lang };
    const s = this.behavior.state;
    if ((Object.keys(config) as (keyof CalendarConfig)[]).some((key) => s[key] !== config[key])) {
      this.behavior.configure(config);
      // Not a date: none.
      Object.assign(this, { value: s.value, start: s.start, end: s.end });
    }
  }

  updated() {
    // Before the focus moves there, so that the list does not only scroll to its edge.
    if (this.follow === SELECTED) this.renderRoot.querySelector(SELECTED)?.scrollIntoView({ block: 'center' });
    if (!this.follow) return;
    this.renderRoot.querySelector<HTMLElement>(this.follow)?.focus();
    this.follow = '';
  }

  render() {
    const { confirm } = this.behavior.state;
    return html`<div part="container" class="${confirm ? 'confirm' : 'plain'} ${this.modal ? 'modal' : ''}" @mousedown=${this.keepFocus} @keydown=${this.onEscape}
      @mouseleave=${() => this.behavior.hover('')}>${confirm ? this.confirmed() : this.plain()}</div>`;
  }

  /** The days of a month, a day is taken over at once. */
  private plain() {
    const b = this.behavior, { range, anchor } = b.state, m = this.texts.messages;
    return html`<div part="header">
        ${this.page(-1, m.previousMonth)}
        <span part="title" id="title" aria-live="polite">${b.title}</span>
        ${this.page(1, m.nextMonth)}
      </div>
      ${range ? html`<span class="name" aria-live="polite">${anchor ? m.endDate : m.startDate}</span>` : nothing}
      ${this.days(b.state.value)}`;
  }

  /** With menus for month and year, and Cancel and OK. */
  private confirmed() {
    const b = this.behavior, { view, draft } = b.state, { modal } = this, m = this.texts.messages;
    return html`${modal ? html`<div part="top"><div part="supporting">${m.selectDate}</div><div part="headline" aria-live="polite">${b.headline || m.selectedDate}</div></div>` : nothing}
      <div part="header" class=${view}>
        <span class="name" id="title" aria-live="polite">${b.title}</span>
        ${modal ? html`${this.menu('years', b.title)}${this.page(-1, m.previousMonth)}${this.page(1, m.nextMonth)}` : html`
          <div class="group">${this.page(-1, m.previousMonth)}${this.menu('months', b.month)}${this.page(1, m.nextMonth)}</div>
          <div class="group">${this.page(-12, m.previousYear)}${this.menu('years', b.year)}${this.page(12, m.nextYear)}</div>`}
      </div>
      ${view === 'days' ? this.days(draft, !modal) : this.list(view, view === 'months' ? b.months : b.years)}
      ${view === 'days' || modal ? this.actions(() => b.cancel(), () => b.accept(), b.canConfirm) : nothing}`;
  }

  /** Days of the shown month. outside: also those of the months before and after in the same weeks. */
  private days(selected: string, outside = false) {
    const b = this.behavior;
    return html`<table part="calendar" role="grid" aria-labelledby="title" @keydown=${this.onGridKey}>
        <thead><tr>${b.weekdays.map(({ short, long }) => html`<th part="weekday" scope="col"><span aria-hidden="true">${short}</span><span class="name">${long}</span></th>`)}</tr></thead>
        <tbody>${b.weeks.map((week) => html`<tr>${week.map((day) => (day && (outside || !day.outside) ? this.day(day, selected) : html`<td></td>`))}</tr>`)}</tbody>
      </table>`;
  }

  /** A day. With range, its place in the range as part: start, end, between, or single for a range of one day. */
  private day({ date, day, disabled, outside }: Day, value: string) {
    const b = this.behavior, { active, range } = b.state, today = date === b.today;
    const common = (parts: string, content: unknown) => html`<button part="day ${parts} ${today ? 'today' : ''}" type="button"
      tabindex=${date === active ? 0 : -1} aria-label=${b.name(date)} aria-current=${today ? 'date' : nothing} aria-disabled=${disabled}
      @mouseenter=${() => b.hover(disabled ? '' : date)} @click=${() => this.press(date, disabled)}>${content}</button>`;
    if (range) {
      const place = b.place(date);
      return html`<td role="gridcell" part="cell ${place}" aria-selected=${!!place}>${common(`${place} ${place && place !== 'between' ? 'selected' : ''}`, day)}</td>`;
    }
    const selected = date === value;
    return html`<td role="gridcell" aria-selected=${selected}>${common(`${selected ? 'selected' : ''} ${outside ? 'outside' : ''}`, day)}</td>`;
  }

  /** Button to the previous (-1) or next (1) month, or year (-12, 12). Not disabled at the limits: the focus would be lost. */
  private page(months: number, name: string) {
    const icon = months < 0 ? this.icons.previous : this.icons.next;
    return html`<button part="month" type="button" aria-label=${name} aria-disabled=${!this.behavior.canMove(months)}
      @click=${() => { if (this.behavior.canMove(months)) this.behavior.moveMonths(months); }}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`;
  }

  /** Button that opens the choice of months or years, or returns to the days. */
  private menu(view: Exclude<View, 'days'>, text: string) {
    const b = this.behavior, expanded = b.state.view === view;
    return html`<button part="menu-button" type="button" data-view=${view} aria-label=${`${this.viewName(view)}: ${text}`} aria-expanded=${expanded} aria-controls="choices"
      ?disabled=${b.state.view !== 'days' && !expanded} @click=${() => { if (expanded) this.back(); else { b.show(view); this.follow = SELECTED; } }}>${text}
      <svg part="arrow" viewBox="0 0 24 24" aria-hidden="true">${this.icons.menu}</svg></button>`;
  }

  private list(view: Exclude<View, 'days'>, choices: Choice[]) {
    return html`<div part="choices" id="choices" class=${view} role="listbox" aria-label=${this.viewName(view)} @keydown=${this.onListKey}>
      ${choices.map(({ value, label, selected, disabled }) => html`<button part="choice ${selected ? 'chosen' : ''}" type="button" role="option"
        aria-selected=${selected} tabindex=${selected ? 0 : -1} ?disabled=${disabled}
        @click=${() => { this.back(() => this.behavior.jump(value)); }}><svg part="check" viewBox="0 0 24 24" aria-hidden="true">${this.icons.chosen}</svg>${label}</button>`)}</div>`;
  }

  private viewName(view: Exclude<View, 'days'>) { return view === 'months' ? this.texts.messages.month : this.texts.messages.year; }

  /** To the days. The focus returns to the button that opened the list. */
  private back(how = () => this.behavior.show('days')) {
    this.follow = `[data-view="${this.behavior.state.view}"]`;
    how();
  }

  /** Press on a day. With range, the focus stays in the calendar until the end is chosen. */
  private press(date: string, disabled: boolean) {
    if (disabled) return;
    this.behavior.press(date);
    if (this.behavior.state.confirm || this.behavior.state.anchor) this.follow = DAY;
  }

  /** An open list of months or years closes first. Otherwise Escape goes on to the field around. */
  private onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || this.behavior.state.view === 'days') return;
    e.preventDefault();
    e.stopPropagation();
    this.back();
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

  private onListKey(e: KeyboardEvent) {
    const items = [...(e.currentTarget as Element).querySelectorAll<HTMLElement>('button:not(:disabled)')], at = items.indexOf(e.target as HTMLElement);
    // The years of a modal dialog stand in three columns.
    const row = this.modal ? 3 : 1;
    const to = ({ ArrowDown: at + row, ArrowUp: at - row, ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    items[to]?.focus();
  }

  /** A press beside the buttons must not take the focus out of the calendar. */
  private keepFocus(e: Event) {
    if (!(e.target as Element).closest('button, [part~="actions"]')) e.preventDefault();
  }
}
