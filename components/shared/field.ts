/**
 * A value that is typed as text: common part of every field, see ADR 011. Without Lit, without DOM.
 * A field reads a text as a value and writes a value as text, in the format of its type. The value is empty while the text is none.
 */
import { custom, type Problem } from './problem';

export interface FieldState {
  /** In the format of the type, regardless of the locale. Empty: none, or the text is not a value. */
  value: string;
  /** What is in the input, in the format of the locale. */
  text: string;
  locale: string;
  required: boolean;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
export type FieldConfig = Pick<FieldState, 'value' | 'locale' | 'required' | 'disabled' | 'customError'>;

const known = (locale: string) => { try { return !!Intl.getCanonicalLocales(locale)[0]; } catch { return false; } };

export abstract class FieldBehavior<S extends FieldState = FieldState> {
  /** The value when the field was completed the last time. A different one is reported with change. */
  private committed = '';

  constructor(public state: S, protected notify: (reaction?: Reaction) => void = () => {}) {}

  /** Value of a text, or undefined. short: also accepts what may still be typed further, such as a year with two digits. */
  protected abstract parse(text: string, short: boolean): string | undefined;
  /** Text of a value. */
  protected abstract format(value: string): string;
  /** A value that the application gave, in the format of the type. Empty if it is none. */
  protected abstract normalize(value: string): string;
  /** Problem of a value, beyond its format, for example a limit. */
  protected check(_value: string): Problem | null { return null; }
  /** After the locale changed, before the text is written anew. */
  protected localized() {}
  /** Whether a change of the configuration writes the text anew, besides one of the locale. */
  protected reformats(_patch: Partial<S>): boolean { return false; }

  configure({ value, locale, ...patch }: Partial<FieldConfig> & Partial<S>) {
    Object.assign(this.state, patch);
    const moved = locale !== undefined && locale !== this.state.locale;
    if (moved) {
      this.state.locale = known(locale) ? locale : 'en';
      this.localized();
    }
    if (value !== undefined && value !== this.state.value) this.set(value);
    else if ((moved || this.reformats(patch as Partial<S>)) && this.state.value) this.state.text = this.format(this.state.value);
    this.update({});
  }

  /** Typing. The value follows as soon as the text is complete. */
  input(text: string) {
    if (this.state.disabled) return;
    this.change(this.parse(text, false) ?? '', text);
  }

  /** Completes the input: a value is written in the format of the locale. */
  commit() {
    if (this.state.disabled) return;
    const { text } = this.state, value = this.parse(text, true) ?? '';
    this.change(value, value ? this.format(value) : text.trim());
    const changed = value !== this.committed;
    this.committed = value;
    this.update({ touched: true } as Partial<S>);
    if (changed) this.notify('change');
  }

  reset(value: string) {
    this.set(value);
    this.update({ touched: false } as Partial<S>);
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { value, text, required, customError } = this.state;
    if (customError) return custom(customError);
    if (!value) return text.trim() ? { code: 'format' } : required ? { code: 'required' } : null;
    return this.check(value);
  }

  /** A new value and its text, by typing or choosing. */
  protected change(value: string, text: string) {
    const changed = value !== this.state.value;
    this.update({ value, text } as Partial<S>);
    if (changed) this.notify('input');
  }

  /** A value from the application: it is the committed one. */
  private set(value: string) {
    const next = this.normalize(value);
    this.committed = next;
    Object.assign(this.state, { value: next, text: next && this.format(next) });
  }

  protected update(patch: Partial<S>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
