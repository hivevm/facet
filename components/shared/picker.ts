/** A value that is typed or chosen from a list or calendar: common part of date field and time field. Without Lit, without DOM. */
export interface PickerState {
  /** In the format of ISO 8601, so that values can be compared as text. Empty: none, or the text is not complete. */
  value: string;
  /** What is in the input, in the format of the locale. */
  text: string;
  /** Limits, in the format of the value. Empty: none. */
  min: string;
  max: string;
  locale: string;
  required: boolean;
  open: boolean;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The message that is currently shown. */
  error: string;
}
export type Reaction = 'input' | 'change';
export type PickerConfig = Pick<PickerState, 'value' | 'min' | 'max' | 'locale' | 'required' | 'disabled' | 'customError'>;

export const EMPTY: PickerState = {
  value: '', text: '', min: '', max: '', locale: 'en', required: false, open: false, disabled: false, touched: false, customError: '', error: '',
};

const formats = new Map<string, Intl.DateTimeFormat>();
/** Always the Gregorian calendar, Latin digits and UTC, the rest comes from the locale. Kept, because creating one is slow. */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let format = formats.get(key);
  if (!format) formats.set(key, format = new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC', ...options }));
  return format;
}

const known = (locale: string) => { try { return !!Intl.getCanonicalLocales(locale)[0]; } catch { return false; } };

export abstract class PickerBehavior<S extends PickerState = PickerState> {
  private committed = '';

  constructor(public state: S, private notify: (reaction?: Reaction) => void = () => {}) {}

  /** Value of a text, or undefined. short: also accepts what may still be typed further, such as a year with two digits. */
  protected abstract parse(text: string, short: boolean): string | undefined;
  protected abstract format(value: string): string;
  /** Whether a text is a value. */
  protected abstract valid(value: string): boolean;
  /** Expected format, as an example or pattern. */
  abstract get hint(): string;
  /** Further state when it opens. */
  protected abstract opening(): Partial<S>;

  configure({ value, locale, ...patch }: Partial<PickerConfig>) {
    Object.assign(this.state, patch);
    const moved = locale !== undefined && locale !== this.state.locale;
    if (moved) this.state.locale = known(locale) ? locale : 'en';
    if (value !== undefined && value !== this.state.value) this.set(value);
    else if (moved && this.state.value) this.state.text = this.format(this.state.value);
    this.update({});
    if (this.state.disabled) this.close();
  }

  /** Typing. The value follows as soon as the text is complete. */
  input(text: string) {
    if (this.state.disabled) return;
    this.change(this.parse(text, false) ?? '', text);
  }

  /** Chooses a value from the open list or calendar and closes it. */
  protected choose(value: string) {
    if (this.state.disabled || !this.allowed(value)) return;
    this.close();
    this.change(value, this.format(value));
    this.commit();
  }

  /** Completes the input. */
  commit() {
    if (this.state.disabled) return;
    const { text } = this.state, value = this.parse(text, true) ?? '';
    this.change(value, value ? this.format(value) : text.trim());
    const changed = value !== this.committed;
    this.committed = value;
    this.update({ touched: true } as Partial<S>);
    if (changed) this.notify('change');
  }

  open() { if (!this.state.disabled && !this.state.open) this.update({ ...this.opening(), open: true }); }
  close() { if (this.state.open) this.update({ open: false } as Partial<S>); }
  toggle() { if (this.state.open) this.close(); else this.open(); }

  reset(value: string) {
    this.close();
    this.set(value);
    this.update({ touched: false } as Partial<S>);
  }

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string {
    const { value, text, required, customError } = this.state;
    if (customError) return customError;
    if (!value) return text.trim() ? `Format: ${this.hint}` : required ? 'Required field' : '';
    return this.beyond(value);
  }

  /** Message for a value that is not within the limits. */
  beyond(value: string): string {
    const { min, max } = this.state;
    if (min && value < min) return `Not before ${this.format(min)}`;
    if (max && value > max) return `Not after ${this.format(max)}`;
    return '';
  }

  /** Whether a value is within the limits. */
  protected allowed(value: string): boolean {
    return !this.beyond(value);
  }

  private change(value: string, text: string) {
    const changed = value !== this.state.value;
    this.update({ value, text } as Partial<S>);
    if (changed) this.notify('input');
  }

  private set(value: string) {
    const next = this.valid(value) ? value : '';
    this.committed = next;
    Object.assign(this.state, { value: next, text: next && this.format(next) });
  }

  protected update(patch: Partial<S>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : '';
    this.notify();
  }
}
