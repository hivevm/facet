/** State, actions and reactions. Without Lit, without DOM. See spec/behavior.json. */
import { ToggleBehavior, type ToggleReaction, type ToggleState } from '../../shared/toggle';
import type { Problem } from '../../shared/problem';

export interface CheckboxState extends ToggleState {
  indeterminate: boolean;
  required: boolean;
  touched: boolean;
  /** The problem that is currently shown. */
  error: Problem | null;
}

export class CheckboxBehavior extends ToggleBehavior<CheckboxState> {
  constructor(react?: (reaction: ToggleReaction) => void) {
    super({ checked: false, disabled: false, indeterminate: false, required: false, touched: false, error: null }, react);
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

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null { return this.state.required && !this.state.checked ? { code: 'required' } : null; }

  protected toggled() {
    this.state.indeterminate = false;
    this.commit();
  }

  private validate() {
    this.state.error = this.state.touched && !this.state.disabled ? this.problem : null;
  }
}
