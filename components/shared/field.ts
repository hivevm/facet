/**
 * Common part of every field, see CMP-fields-share-anatomy. Without Lit, without DOM.
 * CheckedBehavior: what every field checks, whatever its value, and when it shows a problem. The
 * file area builds on it. FieldBehavior: a value that is typed as text. A field reads a text as a
 * value and writes a value as text, in the format of its type. The value is empty while the text is
 * none.
 */
import { custom, type Problem } from './problem';

/** What every field checks. */
export interface CheckedState {
  required: boolean;
  disabled: boolean;
  /**
   * Shown, focusable and sent with the form, but not changed by the user, and not checked, as a
   * native readonly input (CMP-read-only-and-hints).
   */
  readOnly?: boolean;
  /** Whether the field was left, or changed by a choice. From then on its problem is shown. */
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}

export interface FieldState extends CheckedState {
  /**
   * In the format of the type, regardless of the locale. Empty: none, or the text is not a value.
   */
  value: string;
  /** What is in the input, in the format of the locale. */
  text: string;
  locale: string;
}
export type Reaction = 'input' | 'change';
export type FieldConfig = Pick<FieldState, 'value' | 'locale' | 'required' | 'disabled' | 'readOnly' | 'customError'>;

const known = (locale: string) => { try { return !!Intl.getCanonicalLocales(locale)[0]; } catch { return false; } };

/**
 * The checks of every field, in the same order: own error, then what is not a value (the format),
 * required, then the checks of the type. A problem is shown once the field was touched; an own
 * error and one that is urgent at once.
 */
export abstract class CheckedBehavior<S extends CheckedState> {
  constructor(public state: S, protected notify: (reaction?: Reaction) => void = () => {}) {}

  /** Whether the field has no value. */
  protected abstract get empty(): boolean;
  /** What was given is not a value, for example a text in another format. */
  protected invalid(): Problem | null { return null; }
  /** Problem of the value beyond its format, for example a limit. Only with a value. */
  protected checked(): Problem | null { return null; }
  /** Whether the problem is shown before the field was touched. Always with an own error. */
  protected get urgent(): boolean { return !!this.state.customError; }
  /** Disabled or read-only: the user changes nothing, and no problem is shown. */
  protected get locked(): boolean { return this.state.disabled || !!this.state.readOnly; }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { required, customError } = this.state;
    return custom(customError) ?? this.invalid() ?? (this.empty ? (required ? { code: 'required' } : null) : this.checked());
  }

  protected update(patch: Partial<S>) {
    Object.assign(this.state, patch);
    this.state.error = !this.locked && (this.state.touched || this.urgent) ? this.problem : null;
    this.notify();
  }
}

export abstract class FieldBehavior<S extends FieldState = FieldState> extends CheckedBehavior<S> {
  /**
   * The value when the field was completed the last time. A different one is reported with change.
   */
  private committed = '';

  /**
   * Value of a text, or undefined. short: also accepts what may still be typed further, such as a
   * year with two digits.
   */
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
    if (this.locked) return;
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

  /**
   * Whether there is something to clear. The field offers it only when it is not required
   * (CMP-fields-share-anatomy).
   */
  get canClear(): boolean { return !this.locked && this.state.text !== ''; }

  /**
   * Empties the field for the user: the clear button. Completed with commit(), like any other
   * input.
   */
  clear() { if (this.canClear) this.change('', ''); }

  protected get empty() { return !this.state.value; }
  /** A text that is no value. */
  protected invalid(): Problem | null { return !this.state.value && this.state.text.trim() ? { code: 'format' } : null; }
  protected checked() { return this.check(this.state.value); }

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
}
