/**
 * Typed text: common part of text field and text area. Without Lit, without DOM. A field whose
 * value is its text, see field.ts.
 */
import type { Problem } from './problem';
import { FieldBehavior, type FieldConfig, type FieldState, type Reaction } from './field';

export type { Reaction };

export interface TextState extends FieldState {
  /** Largest number of characters. 0: no limit. */
  maxLength: number;
  /**
   * Text field only: a regular expression the whole text matches, as the native pattern, with the
   * flag v. Empty, or not valid: none.
   */
  pattern?: string;
}
export type TextConfig = FieldConfig & Pick<TextState, 'maxLength' | 'pattern'>;

/** The pattern as the browser reads it, or null if it is none. */
function compile(pattern: string): RegExp | null {
  try { return new RegExp(`^(?:${pattern})$`, 'v'); } catch { return null; }
}

export class TextBehavior extends FieldBehavior<TextState> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({ value: '', text: '', locale: 'en', required: false, maxLength: 0, disabled: false, touched: false, customError: '', error: null }, notify);
  }

  configure(patch: Partial<TextConfig>) { super.configure(patch); }

  /** Typing. Reports input on every call, also with the same text. */
  input(value: string) {
    if (this.locked) return;
    this.update({ value, text: value });
    this.notify('input');
  }

  /** Without a value: empty. */
  reset(value = '') { super.reset(value); }

  /** Used and allowed characters. Empty without a limit. */
  get counter(): string {
    const { value, maxLength } = this.state;
    return maxLength > 0 ? `${value.length}/${maxLength}` : '';
  }

  /** Spaces only count as empty. */
  protected check(value: string): Problem | null {
    const { required, maxLength } = this.state;
    if (required && !value.trim()) return { code: 'required' };
    if (maxLength > 0 && value.length > maxLength) return { code: 'tooLong', max: maxLength };
    if (value && this.state.pattern && compile(this.state.pattern)?.test(value) === false) return { code: 'pattern' };
    return null;
  }

  /** The text is the value. */
  protected parse(text: string) { return text; }
  protected format(value: string) { return value; }
  protected normalize(value: string) { return value; }
}
