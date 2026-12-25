/** Typed text: common part of text field and text area. Without Lit, without DOM. */
import { custom, type Problem } from './problem';

export interface TextState {
  value: string;
  required: boolean;
  maxLength: number;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';

export class TextBehavior {
  state: TextState = { value: '', required: false, maxLength: 0, disabled: false, touched: false, customError: '', error: null };
  private initial = '';
  private committed = '';

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<Pick<TextState, 'value' | 'required' | 'maxLength' | 'disabled' | 'customError'>>) {
    if (patch.value !== undefined && patch.value !== this.state.value) this.committed = patch.value;
    this.update(patch);
  }

  input(value: string) {
    if (this.state.disabled) return;
    this.update({ value });
    this.notify('input');
  }

  commit() {
    if (this.state.disabled) return;
    const changed = this.state.value !== this.committed;
    this.committed = this.state.value;
    this.update({ touched: true });
    if (changed) this.notify('change');
  }

  reset() {
    this.committed = this.initial;
    this.update({ value: this.initial, touched: false });
  }

  /** Used and allowed characters. Empty without a limit. */
  get counter(): string {
    const { value, maxLength } = this.state;
    return maxLength > 0 ? `${value.length}/${maxLength}` : '';
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { value, required, maxLength, customError } = this.state;
    if (customError) return custom(customError);
    if (required && !value.trim()) return { code: 'required' };
    if (maxLength > 0 && value.length > maxLength) return { code: 'tooLong', max: maxLength };
    return null;
  }

  private update(patch: Partial<TextState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
