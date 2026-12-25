/** Typed text: common part of text field and text area. Without Lit, without DOM. */
export interface TextState {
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

export class TextBehavior {
  state: TextState = { value: '', required: false, maxLength: 0, disabled: false, touched: false, customError: '', error: '' };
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

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string {
    const { value, required, maxLength, customError } = this.state;
    if (customError) return customError;
    if (required && !value.trim()) return 'Required field';
    if (maxLength > 0 && value.length > maxLength) return `At most ${maxLength} characters`;
    return '';
  }

  private update(patch: Partial<TextState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : '';
    this.notify();
  }
}
