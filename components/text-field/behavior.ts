/** State, actions and reactions. Without Lit, without DOM. */
export interface TextFieldState {
  value: string;
  required: boolean;
  maxLength: number;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the field does not know. */
  customError: string;
  /** The message that is currently shown. */
  error: string;
}
export type Reaction = 'input' | 'change';

export class TextFieldBehavior {
  state: TextFieldState = { value: '', required: false, maxLength: 0, disabled: false, touched: false, customError: '', error: '' };
  private initial = '';
  private committed = '';

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<Pick<TextFieldState, 'value' | 'required' | 'maxLength' | 'disabled' | 'customError'>>) {
    if (patch.value !== undefined && patch.value !== this.state.value) this.committed = patch.value;
    this.update(patch);
  }

  input(value: string) {
    if (this.state.disabled) return;
    this.update({ value });
    this.notify('input');
  }

  /** Empties the field for the user. Completed with commit(), like any other input. */
  clear() { if (this.canClear) this.input(''); }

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

  get canClear(): boolean { return !this.state.disabled && this.state.value !== ''; }

  /** Used and allowed characters. Empty without a limit. */
  get counter(): string {
    const { value, maxLength } = this.state;
    return maxLength > 0 ? `${value.length}/${maxLength}` : '';
  }

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string {
    const { value, required, maxLength, customError } = this.state;
    if (customError) return customError;
    if (required && !value.trim()) return 'Required field';
    if (maxLength > 0 && value.length > maxLength) return `At most ${maxLength} characters`;
    return '';
  }

  private update(patch: Partial<TextFieldState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : '';
    this.notify();
  }
}
