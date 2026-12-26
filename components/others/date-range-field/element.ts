/** Binding of the date range field: properties, events, form, keyboard, ARIA and the markup that carries them. A renderer adds the look. */
import { html, nothing, type PropertyDeclarations, type SVGTemplateResult } from 'lit';
import { DateRangeFieldBehavior, type DateRangeFieldConfig, type Day, type Reaction } from './behavior';
import { FieldElement } from '../../shared/control-element';

/** Icons of the design, in a box of 24 × 24. open: on the button that opens the calendar, previous and next: buttons to the month before and after. */
export interface DateRangeFieldIcons { open: SVGTemplateResult; previous: SVGTemplateResult; next: SVGTemplateResult }

/** The day that the keyboard is on. */
const DAY = '[part~="day"][tabindex="0"]';

/** Two dates, typed or chosen in one calendar: first the start, then the end. */
export abstract class DateRangeFieldElement extends FieldElement {
  static properties: PropertyDeclarations = {
    variant: { reflect: true },
    start: {},
    end: {},
    min: {},
    max: {},
    locale: {},
  };
  /** A design may show several values the same way, but accepts all of them. */
  declare variant: 'filled' | 'outlined';
  /** First and last day, in the format yyyy-mm-dd, regardless of what the field shows. */
  declare start: string;
  declare end: string;
  declare min: string;
  declare max: string;
  /** Decides how dates are written. Without it: the language of the page. */
  declare locale: string;
  /** Both dates are needed. */
  declare required: boolean;

  /** Icons of the design, see DateRangeFieldIcons. */
  protected abstract readonly icons: DateRangeFieldIcons;

  protected behavior = new DateRangeFieldBehavior((reaction) => this.react(reaction));
  /** What gets the focus after the next update. */
  private follow = '';
  private rendering = false;

  constructor(variant: DateRangeFieldElement['variant']) {
    super();
    this.variant = variant;
    this.start = '';
    this.end = '';
    this.min = '';
    this.max = '';
    this.locale = '';
    // Only fires here when the focus leaves the whole component. An update may remove the element with the focus.
    this.addEventListener('focusout', () => { if (!this.rendering) this.behavior.commit(); });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.behavior.close();
  }

  protected performUpdate() {
    this.rendering = true;
    try { super.performUpdate(); } finally { this.rendering = false; }
  }

  /** Behavior to properties and events. */
  protected react(reaction?: Reaction) {
    this.start = this.behavior.state.start;
    this.end = this.behavior.state.end;
    this.requestUpdate();
    this.emit(reaction);
  }

  /** Properties to behavior. */
  private push() {
    const { start, end, min, max, required, disabled } = this, s = this.behavior.state;
    const config: Partial<DateRangeFieldConfig> = { start, end, min, max, required, disabled, locale: this.locale || this.texts.lang, customError: this.error };
    if ((Object.keys(config) as (keyof DateRangeFieldConfig)[]).some((key) => s[key] !== config[key])) this.behavior.configure(config);
  }

  willUpdate() { this.push(); }

  updated() {
    // Both under the name, first the start. Nothing while both are empty.
    this.submit(this.start || this.end ? [this.start, this.end] : []);
    this.validate(this.disabled ? '' : this.texts.problem(this.behavior.problem, this.hint), this.find('start'));
    const { open } = this.behavior.state, popup = this.find('panel');
    if (this.isConnected && open !== popup.matches(':popover-open')) popup.togglePopover(open);
    if (!this.follow) return;
    this.renderRoot.querySelector<HTMLElement>(this.follow)?.focus();
    this.follow = '';
  }

  formResetCallback() { this.behavior.reset(this.getAttribute('start') ?? '', this.getAttribute('end') ?? ''); }

  protected find(name: string) { return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`)!; }

  /** Expected format, in the language of the page. */
  protected get hint() { return this.behavior.hint(this.texts.messages.dateFields); }

  render() {
    const { error, startText, endText, open } = this.behavior.state, m = this.texts.messages;
    const message = this.texts.problem(error, this.hint) || this.supporting;
    return html`
      <div part="field" class="${error ? 'error' : ''} ${startText || endText ? 'populated' : ''}">
        <div part="input" class="control">
          ${this.input('start', startText, m.startDate)}<span part="separator" aria-hidden="true">–</span>${this.input('end', endText, m.endDate)}
        </div>
        <label part="label" id="label" for="start">${this.label}${this.required ? ' *' : ''}</label>
        <button part="button" type="button" aria-label=${m.chooseDates} aria-haspopup="dialog" aria-expanded=${open} aria-controls="popup"
          ?disabled=${this.disabled} @click=${this.onButton} @keydown=${this.onEscape}>
          <svg part="icon" viewBox="0 0 24 24" aria-hidden="true">${this.icons.open}</svg></button>
      </div>
      ${this.popup()}
      <div part="support" id="support" class="${error ? 'error' : ''} ${message || this.required ? '' : 'empty'}" aria-live="polite">${message}</div>`;
  }

  private input(which: 'start' | 'end', text: string, name: string) {
    const { error } = this.behavior.state;
    return html`<input part=${which} id=${which} .value=${text} ?disabled=${this.disabled} autocomplete="off" spellcheck="false"
      placeholder=${this.hint} ?required=${this.required} aria-labelledby="label ${which}-name" aria-invalid=${!!error} aria-describedby="support"
      @input=${(e: Event) => { e.stopPropagation(); this.act(() => this.behavior.input(which, (e.target as HTMLInputElement).value)); }}
      @change=${(e: Event) => { e.stopPropagation(); this.behavior.complete(which); }}
      @keydown=${this.onKey}><span class="name" id="${which}-name">${name}</span>`;
  }

  private popup() {
    const b = this.behavior, { open, anchor } = b.state, m = this.texts.messages;
    return html`<div part="panel" id="popup" role="dialog" aria-label=${m.chooseDates} popover="manual"
      @mousedown=${this.keepFocus} @keydown=${this.onEscape} @mouseleave=${() => b.hover('')}>
      <div part="header">
        ${this.page(-1, m.previousMonth)}
        <span part="title" id="title" aria-live=${open ? 'polite' : nothing}>${b.title}</span>
        ${this.page(1, m.nextMonth)}
      </div>
      <span class="name" aria-live=${open ? 'polite' : nothing}>${anchor ? m.endDate : m.startDate}</span>
      <table part="calendar" role="grid" aria-labelledby="title" @keydown=${this.onGridKey}>
        <thead><tr>${b.weekdays.map(({ short, long }) => html`<th part="weekday" scope="col"><span aria-hidden="true">${short}</span><span class="name">${long}</span></th>`)}</tr></thead>
        <tbody>${b.weeks.map((week) => html`<tr>${week.map((day) => (day && !day.outside ? this.day(day) : html`<td></td>`))}</tr>`)}</tbody>
      </table></div>`;
  }

  /** Button to the previous (-1) or next (1) month. Not disabled at the limits: the focus would be lost. */
  private page(months: number, name: string) {
    const icon = months < 0 ? this.icons.previous : this.icons.next;
    return html`<button part="month" type="button" aria-label=${name} aria-disabled=${!this.behavior.canMove(months)}
      @click=${() => { if (this.behavior.canMove(months)) this.behavior.moveMonths(months); }}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`;
  }

  /** A day, with its place in the range as part: start, end, between, or single for a range of one day. */
  private day({ date, day, disabled }: Day) {
    const b = this.behavior, { active } = b.state, today = date === b.today, place = b.place(date);
    return html`<td role="gridcell" part="cell ${place}" aria-selected=${!!place}><button part="day ${place} ${place && place !== 'between' ? 'selected' : ''} ${today ? 'today' : ''}"
      type="button" tabindex=${date === active ? 0 : -1} aria-label=${b.name(date)} aria-current=${today ? 'date' : nothing} aria-disabled=${disabled}
      @mouseenter=${() => b.hover(disabled ? '' : date)} @click=${() => { if (!disabled) this.pick(date); }}>${day}</button></td>`;
  }

  /** Chooses a day. After the end, the calendar closes and the focus returns to the button. */
  private pick(date?: string) {
    this.behavior.pick(date);
    if (this.behavior.state.open) this.follow = DAY;
    else this.find('button').focus();
  }

  /** Runs an action with the current properties, even if they were set just before. */
  private act(action: () => void) {
    this.push();
    action();
  }

  private onButton() {
    this.act(() => this.behavior.toggle());
    if (this.behavior.state.open) this.follow = DAY;
  }

  private onKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    this.onEscape(e);
    if (e.key === 'ArrowDown' && !this.behavior.state.open) {
      e.preventDefault();
      this.act(() => this.behavior.open());
      this.follow = DAY;
    } else if (e.key === 'Enter') {
      this.behavior.commit();
      // The form checks and sends what the update passes on to it.
      this.updateComplete.then(() => this.internals.form?.requestSubmit());
    }
  }

  private onEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.behavior.state.open) return;
    // Not further: a dialog around the field stays open.
    e.preventDefault();
    e.stopPropagation();
    this.behavior.close();
    this.find('button').focus();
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
  private keepFocus(e: Event) {
    if (!(e.target as Element).closest('button')) e.preventDefault();
  }
}
