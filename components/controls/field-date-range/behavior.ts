/**
 * State, actions and reactions. Without Lit, without DOM. Typing and checks come from two date
 * fields: field-date/behavior.ts. The calendar with its range: shared/pickers/calendar/behavior.ts.
 * Dates are calculated in UTC, so that no time zone shifts them.
 */
import { FieldDateBehavior, isDate } from '../field-date/behavior';
import type { DateFields, DateTimeConfig } from '../../shared/picker';
import { custom, type Problem } from '../../shared/problem';

export type Reaction = 'input' | 'change';

export interface FieldDateRangeState {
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
  disabled: boolean;
  /** See CheckedState in shared/field.ts. */
  readOnly: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type FieldDateRangeConfig = Pick<FieldDateRangeState, 'start' | 'end' | 'min' | 'max' | 'locale' | 'required' | 'disabled' | 'readOnly' | 'customError'>;

export class FieldDateRangeBehavior {
  state: FieldDateRangeState = {
    start: '', end: '', startText: '', endText: '', min: '', max: '', locale: 'en', required: false, open: false,
    disabled: false, readOnly: false, touched: false, customError: '', error: null,
  };
  /**
   * Typing and checks of each date. Their own reactions are not used: the range reports once for
   * both.
   */
  private from: FieldDateBehavior;
  private to: FieldDateBehavior;
  /** Values at the last input and change event. */
  private reported = '/';
  private committed = '/';

  constructor(private notify: (reaction?: Reaction) => void = () => {}, now?: () => Date) {
    this.from = new FieldDateBehavior(undefined, now);
    this.to = new FieldDateBehavior(undefined, now);
    this.sync();
  }

  configure({ start, end, customError, ...patch }: Partial<FieldDateRangeConfig>) {
    if (customError !== undefined) this.state.customError = customError;
    const shared: Partial<DateTimeConfig> = patch;
    this.from.configure({ ...shared, ...(start === undefined ? {} : { value: start }) });
    this.to.configure({ ...shared, ...(end === undefined ? {} : { value: end }) });
    if (start !== undefined || end !== undefined) this.reported = this.committed = this.pair;
    if (this.locked) this.close();
    this.update();
  }

  /** Typing in one of the inputs. The value follows as soon as the text is complete. */
  input(which: 'start' | 'end', text: string) {
    if (this.locked) return;
    const field = which === 'start' ? this.from : this.to;
    field.input(text);
    this.update();
  }

  /**
   * Completes the text of one input, for example a short year, while the focus moves to the other
   * one. Errors wait until commit().
   */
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
    if (this.locked || this.state.open) return;
    this.state.open = true;
    this.update();
  }

  /** Closes the calendar. A start chosen there without an end is discarded. */
  close() {
    if (!this.state.open) return;
    this.state.open = false;
    this.update();
  }

  toggle() { if (this.state.open) this.close(); else this.open(); }

  /**
   * A range chosen in the calendar: both dates, then the calendar closes and the input is
   * completed.
   */
  pick(start: string, end: string) {
    if (!this.state.open || !isDate(start) || !isDate(end) || this.from.beyond(start) || this.from.beyond(end)) return;
    this.from.configure({ value: start });
    this.to.configure({ value: end });
    this.close();
    this.commit();
  }

  /** Whether there is something to clear in one of the inputs. */
  get canClear(): boolean { return !this.locked && (this.state.startText !== '' || this.state.endText !== ''); }

  /**
   * The clear button: both inputs empty, the calendar closed. Completed with commit(), like typing.
   */
  clear() {
    if (!this.canClear) return;
    this.close();
    this.from.clear();
    this.to.clear();
    this.update();
  }

  reset(start: string, end: string) {
    this.close();
    this.from.reset(start);
    this.to.reset(end);
    this.reported = this.committed = this.pair;
    this.state.touched = false;
    this.update();
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, start, end } = this.state;
    return custom(customError) ?? this.from.problem ?? this.to.problem ?? (start && end && end < start ? { code: 'order' } : null);
  }

  /** Expected format, for example MM/DD/YYYY. */
  hint(fields: DateFields): string { return this.from.hint(fields); }

  /** Disabled or read-only: the user changes nothing, and no problem is shown. */
  private get locked() { return this.state.disabled || this.state.readOnly; }

  private get pair() { return `${this.from.state.value}/${this.to.state.value}`; }

  private sync() {
    const f = this.from.state, t = this.to.state;
    Object.assign(this.state, {
      start: f.value, end: t.value, startText: f.text, endText: t.text, min: f.min, max: f.max, locale: f.locale,
      required: f.required, disabled: f.disabled, readOnly: !!f.readOnly,
    });
  }

  private update() {
    this.sync();
    const { touched, customError } = this.state;
    this.state.error = !this.locked && (touched || customError) ? this.problem : null;
    this.notify();
    if (this.pair === this.reported) return;
    this.reported = this.pair;
    this.notify('input');
  }
}
