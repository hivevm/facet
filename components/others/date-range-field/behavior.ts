/**
 * State, actions and reactions. Without Lit, without DOM. Typing, checks and the calendar come from two date fields and the calendar of a third:
 * date-field/behavior.ts. Dates are calculated in UTC, so that no time zone shifts them.
 */
import { DateFieldBehavior, isDate, type Day } from '../date-field/behavior';
import type { DateFields, PickerConfig } from '../../shared/picker';
import { custom, type Problem } from '../../shared/problem';

export type Reaction = 'input' | 'change';
export type { Day };
/** Where a day lies in the range. Empty: outside of it. */
export type Place = '' | 'start' | 'end' | 'between' | 'single';

export interface DateRangeFieldState {
  /** In the format yyyy-mm-dd. Empty: none, or the text is not complete. */
  start: string;
  end: string;
  /** What is in the inputs, in the format of the locale. */
  startText: string;
  endText: string;
  min: string;
  max: string;
  locale: string;
  /** Both dates are needed. */
  required: boolean;
  open: boolean;
  /** Day that the keyboard is on in the calendar. Its month is the one shown. */
  active: string;
  /** Start chosen in the calendar while the end is still missing. Empty: the next day chosen is the start. */
  anchor: string;
  /** Day under the pointer, it shows where the range would end. */
  preview: string;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type DateRangeFieldConfig = Pick<DateRangeFieldState, 'start' | 'end' | 'min' | 'max' | 'locale' | 'required' | 'disabled' | 'customError'>;

export class DateRangeFieldBehavior {
  state: DateRangeFieldState = {
    start: '', end: '', startText: '', endText: '', min: '', max: '', locale: 'en', required: false, open: false,
    active: '', anchor: '', preview: '', disabled: false, touched: false, customError: '', error: null,
  };
  /** Typing and checks of each date. Their own reactions are not used: the range reports once for both. */
  private from: DateFieldBehavior;
  private to: DateFieldBehavior;
  /** Only its calendar: the shown month, the active day and the days within the limits. */
  private days: DateFieldBehavior;
  /** Values at the last input and change event. */
  private reported = '/';
  private committed = '/';

  constructor(private notify: (reaction?: Reaction) => void = () => {}, now?: () => Date) {
    this.from = new DateFieldBehavior(undefined, now);
    this.to = new DateFieldBehavior(undefined, now);
    this.days = new DateFieldBehavior(undefined, now);
    this.sync();
  }

  configure({ start, end, customError, ...patch }: Partial<DateRangeFieldConfig>) {
    if (customError !== undefined) this.state.customError = customError;
    const shared: Partial<PickerConfig> = patch;
    this.from.configure({ ...shared, ...(start === undefined ? {} : { value: start }) });
    this.to.configure({ ...shared, ...(end === undefined ? {} : { value: end }) });
    this.days.configure(shared);
    if (start !== undefined || end !== undefined) this.reported = this.committed = this.pair;
    if (this.from.state.disabled) this.close();
    this.update();
  }

  /** Typing in one of the inputs. The value follows as soon as the text is complete. While the calendar is open, it follows the date. */
  input(which: 'start' | 'end', text: string) {
    if (this.state.disabled) return;
    const field = which === 'start' ? this.from : this.to;
    field.input(text);
    if (this.state.open && field.state.value) this.days.input(field.state.value);
    this.state.anchor = '';
    this.update();
  }

  /** Completes the text of one input, for example a short year, while the focus moves to the other one. Errors wait until commit(). */
  complete(which: 'start' | 'end') {
    if (this.state.disabled) return;
    (which === 'start' ? this.from : this.to).commit();
    this.update();
  }

  /** Completes both inputs (leaving the field, Enter). */
  commit() {
    if (this.state.disabled) return;
    this.close();
    this.from.commit();
    this.to.commit();
    this.state.touched = true;
    this.update();
    if (this.pair === this.committed) return;
    this.committed = this.pair;
    this.notify('change');
  }

  open() {
    if (this.state.disabled || this.state.open) return;
    this.days.configure({ value: this.from.state.value || this.to.state.value });
    this.days.open();
    Object.assign(this.state, { anchor: '', preview: '' });
    this.update();
  }

  /** Closes the calendar. A start without an end is discarded. */
  close() {
    if (!this.state.open) return;
    this.days.close();
    Object.assign(this.state, { anchor: '', preview: '' });
    this.update();
  }

  toggle() { if (this.state.open) this.close(); else this.open(); }

  /** Chooses a day in the calendar: first the start, then the end. An end before the start becomes the new start. Without a date: the active day. */
  pick(date = this.state.active) {
    if (!this.state.open || !isDate(date) || this.days.beyond(date)) return;
    const { anchor } = this.state;
    if (!anchor || date < anchor) {
      this.state.anchor = date;
      this.days.input(date);
      this.update();
      return;
    }
    this.from.configure({ value: anchor });
    this.to.configure({ value: date });
    this.close();
    this.commit();
  }

  /** The day under the pointer, or none. */
  hover(date: string) {
    if (!this.state.open || date === this.state.preview) return;
    this.state.preview = date;
    this.update();
  }

  /** Moves the active day in the open calendar. It stays within the limits. */
  move(days: number) { this.days.move(days); this.update(); }
  moveMonths(months: number) { this.days.moveMonths(months); this.update(); }
  moveInWeek(end: 1 | -1) { this.days.moveInWeek(end); this.update(); }
  canMove(months: number): boolean { return this.days.canMove(months); }

  reset(start: string, end: string) {
    this.close();
    this.from.reset(start);
    this.to.reset(end);
    this.reported = this.committed = this.pair;
    this.state.touched = false;
    this.update();
  }

  /** Where a day lies in the range. While the end is chosen, the range reaches from the start to the day under the pointer or the active day. */
  place(date: string): Place {
    const { anchor, start, end, preview, active } = this.state;
    let from = start, to = end;
    if (anchor) {
      const until = preview || active;
      from = anchor;
      to = until > anchor ? until : anchor;
    }
    if (!from || !to || to < from) return date === from || date === to ? 'single' : '';
    if (from === to) return date === from ? 'single' : '';
    return date === from ? 'start' : date === to ? 'end' : date > from && date < to ? 'between' : '';
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, start, end } = this.state;
    return custom(customError) ?? this.from.problem ?? this.to.problem ?? (start && end && end < start ? { code: 'order' } : null);
  }

  /** Weeks of the shown month, always six. */
  get weeks(): (Day | null)[][] { return this.days.weeks; }
  get weekdays() { return this.days.weekdays; }
  get title(): string { return this.days.title; }
  get today(): string { return this.days.today; }
  /** Date in words, for screen readers. */
  name(date: string): string { return this.days.name(date); }
  /** Expected format, for example MM/DD/YYYY. */
  hint(fields: DateFields): string { return this.from.hint(fields); }

  private get pair() { return `${this.from.state.value}/${this.to.state.value}`; }

  private sync() {
    const f = this.from.state, t = this.to.state, c = this.days.state;
    Object.assign(this.state, {
      start: f.value, end: t.value, startText: f.text, endText: t.text, min: f.min, max: f.max, locale: f.locale,
      required: f.required, disabled: f.disabled, open: c.open, active: c.active,
    });
  }

  private update() {
    this.sync();
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
    if (this.pair === this.reported) return;
    this.reported = this.pair;
    this.notify('input');
  }
}
