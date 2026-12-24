/** State, actions and reactions. Without Lit, without DOM. */
export interface TextFieldState {
  value: string;
  required: boolean;
  maxLength: number;
  disabled: boolean;
  touched: boolean;
  error: string;
}
export type Reaction = 'input' | 'change';

export class TextFieldBehavior {
  state: TextFieldState = { value: '', required: false, maxLength: 0, disabled: false, touched: false, error: '' };
  private initial = '';
  private committed = '';

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<Pick<TextFieldState, 'value' | 'required' | 'maxLength' | 'disabled'>>) {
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

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string {
    const { value, required, maxLength } = this.state;
    if (required && !value.trim()) return 'Required field';
    if (maxLength > 0 && value.length > maxLength) return `At most ${maxLength} characters`;
    return '';
  }

  private update(patch: Partial<TextFieldState>) {
    Object.assign(this.state, patch);
    this.state.error = this.state.touched && !this.state.disabled ? this.problem : '';
    this.notify();
  }
}
