/** State, actions and reactions. Without Lit, without DOM. See spec/behavior.json. */
import { ToggleBehavior, type ToggleReaction, type ToggleState } from '../shared/toggle';

export interface CheckboxState extends ToggleState {
  indeterminate: boolean;
  required: boolean;
  touched: boolean;
  error: string;
}

export class CheckboxBehavior extends ToggleBehavior<CheckboxState> {
  constructor(react?: (reaction: ToggleReaction) => void) {
    super({ checked: false, disabled: false, indeterminate: false, required: false, touched: false, error: '' }, react);
  }

  configure(patch: Partial<Pick<CheckboxState, 'checked' | 'disabled' | 'indeterminate' | 'required'>>) {
    super.configure(patch);
    this.validate();
  }

  /** The user leaves the checkbox. */
  commit() {
    this.state.touched = true;
    this.validate();
  }

  reset(checked: boolean) {
    super.reset(checked);
    this.state.indeterminate = false;
    this.state.touched = false;
    this.validate();
  }

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string { return this.state.required && !this.state.checked ? 'Required field' : ''; }

  protected toggled() {
    this.state.indeterminate = false;
    this.commit();
  }

  private validate() {
    this.state.error = this.state.touched && !this.state.disabled ? this.problem : '';
  }
}
