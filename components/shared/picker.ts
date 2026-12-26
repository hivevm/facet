/** A value that is typed or chosen from a list or calendar: common part of date field and time field. Without Lit, without DOM. */
import type { Problem } from './problem';
import { FieldBehavior, type FieldConfig, type FieldState, type Reaction } from './field';

export type { Reaction };

export interface PickerState extends FieldState {
  /** In the format of ISO 8601, so that values can be compared as text. Empty: none, or the text is not complete. */
  value: string;
  /** Limits, in the format of the value. Empty: none. */
  min: string;
  max: string;
  open: boolean;
}
/** Placeholders of day, month and year in a pattern such as DD/MM/YYYY. */
export interface DateFields { day: string; month: string; year: string }
export type PickerConfig = FieldConfig & Pick<PickerState, 'min' | 'max'>;

export const EMPTY: PickerState = {
  value: '', text: '', min: '', max: '', locale: 'en', required: false, open: false, disabled: false, touched: false, customError: '', error: null,
};

const formats = new Map<string, Intl.DateTimeFormat>();
/** Always the Gregorian calendar, Latin digits and UTC, the rest comes from the locale. Kept, because creating one is slow. */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let format = formats.get(key);
  if (!format) formats.set(key, format = new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC', ...options }));
  return format;
}

/** A field whose value can also be chosen from what opens beside it. The limits apply to typing and choosing. */
export abstract class PickerBehavior<S extends PickerState = PickerState> extends FieldBehavior<S> {
  /** Whether a text is a value. */
  protected abstract valid(value: string): boolean;
  /** Expected format, as an example or pattern. fields: names of the parts of a date in the language of the reader. */
  abstract hint(fields: DateFields): string;
  /** Further state when it opens. */
  protected abstract opening(): Partial<S>;

  configure(patch: Partial<PickerConfig>) {
    super.configure(patch as Partial<FieldConfig> & Partial<S>);
    if (this.state.disabled) this.close();
  }

  /** Chooses a value from the open list or calendar and closes it. */
  protected choose(value: string) {
    if (this.state.disabled || !this.allowed(value)) return;
    this.close();
    this.change(value, this.format(value));
    this.commit();
  }

  open() { if (!this.state.disabled && !this.state.open) this.update({ ...this.opening(), open: true }); }
  close() { if (this.state.open) this.update({ open: false } as Partial<S>); }
  toggle() { if (this.state.open) this.close(); else this.open(); }

  reset(value: string) {
    this.close();
    super.reset(value);
  }

  /** Problem of a value that is not within the limits. */
  beyond(value: string): Problem | null {
    const { min, max } = this.state;
    if (min && value < min) return { code: 'before', limit: this.format(min) };
    if (max && value > max) return { code: 'after', limit: this.format(max) };
    return null;
  }

  /** Whether a value is within the limits. */
  protected allowed(value: string): boolean {
    return !this.beyond(value);
  }

  protected normalize(value: string) { return this.valid(value) ? value : ''; }
  protected check(value: string) { return this.beyond(value); }
}
