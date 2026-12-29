/**
 * A value that is typed or chosen from a picker beside the field (CMP-fields-share-anatomy).
 * Without Lit, without DOM. PickerBehavior: opening, closing and a choice that completes, for date,
 * time and color field. DateTimeBehavior: limits and the hint of the format, for date and time
 * field.
 */
import type { Problem } from './problem';
import { FieldBehavior, type FieldConfig, type FieldState, type Reaction } from './field';

export type { Reaction };

/** A field with a picker that opens beside it. */
export interface PickerFieldState extends FieldState { open: boolean }

export interface DateTimeState extends PickerFieldState {
  /**
   * In the format of ISO 8601, so that values can be compared as text. Empty: none, or the text is
   * not complete.
   */
  value: string;
  /** Limits, in the format of the value. Empty: none. */
  min: string;
  max: string;
}
/** Placeholders of day, month and year in a pattern such as DD/MM/YYYY. */
export interface DateFields { day: string; month: string; year: string }
export type DateTimeConfig = FieldConfig & Pick<DateTimeState, 'min' | 'max'>;

export const EMPTY: DateTimeState = {
  value: '', text: '', min: '', max: '', locale: 'en', required: false, open: false, disabled: false, touched: false, customError: '', error: null,
};

const formats = new Map<string, Intl.DateTimeFormat>();
/**
 * Always the Gregorian calendar, Latin digits and UTC, the rest comes from the locale. Kept,
 * because creating one is slow.
 */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let format = formats.get(key);
  if (!format) formats.set(key, format = new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC', ...options }));
  return format;
}

/** A field whose value can also be chosen from what opens beside it. Disabled, it closes. */
export abstract class PickerBehavior<S extends PickerFieldState = PickerFieldState> extends FieldBehavior<S> {
  configure(patch: Partial<FieldConfig> & Partial<S>) {
    super.configure(patch);
    if (this.locked) this.close();
  }

  open() { if (!this.locked && !this.state.open) this.update({ open: true } as Partial<S>); }
  close() { if (this.state.open) this.update({ open: false } as Partial<S>); }
  toggle() { if (this.state.open) this.close(); else this.open(); }

  reset(value: string) {
    this.close();
    super.reset(value);
  }

  /** A value of the picker: it closes, and the value is taken over and completed. */
  protected confirmChoice(value: string) {
    if (this.locked || !this.allowed(value)) return;
    this.close();
    this.change(value, this.format(value));
    this.commit();
  }

  /** Whether a value of the picker can be taken over. */
  protected allowed(_value: string): boolean { return true; }
}

/** A date or a time: the limits apply to typing and choosing. */
export abstract class DateTimeBehavior<S extends DateTimeState = DateTimeState> extends PickerBehavior<S> {
  /** Whether a text is a value. */
  protected abstract valid(value: string): boolean;
  /**
   * Expected format, as an example or pattern. fields: names of the parts of a date in the language
   * of the reader.
   */
  abstract hint(fields: DateFields): string;

  configure(patch: Partial<DateTimeConfig>) { super.configure(patch as Partial<FieldConfig> & Partial<S>); }

  /** Problem of a value that is not within the limits. */
  beyond(value: string): Problem | null {
    const { min, max } = this.state;
    if (min && value < min) return { code: 'before', limit: this.format(min) };
    if (max && value > max) return { code: 'after', limit: this.format(max) };
    return null;
  }

  /** A value of the type, within the limits. */
  protected allowed(value: string): boolean { return this.valid(value) && !this.beyond(value); }

  protected normalize(value: string) { return this.valid(value) ? value : ''; }
  protected check(value: string) { return this.beyond(value); }
}
