/** State, actions and reactions. Without Lit, without DOM. See spec/behavior.json. */
import type { Option } from '../shared/option';
import { custom, type Problem } from '../shared/problem';

export interface CheckboxGroupState {
  options: Option[];
  /** Values of the checked options, in their order. Values without an option stay at the end. */
  value: string[];
  required: boolean;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the group does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
export type CheckboxGroupConfig = Pick<CheckboxGroupState, 'options' | 'value' | 'required' | 'disabled' | 'customError'>;

export class CheckboxGroupBehavior {
  state: CheckboxGroupState = { options: [], value: [], required: false, disabled: false, touched: false, customError: '', error: null };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<CheckboxGroupConfig>) {
    if (patch.value) patch.value = [...new Set(patch.value)];
    this.update(patch);
  }

  /** Whether the option at an index is checked. */
  checked(index: number): boolean {
    const option = this.state.options[index];
    return !!option && this.state.value.includes(option.value);
  }

  /** Indices of the checked options. */
  get selected(): number[] { return this.state.options.flatMap((_, i) => (this.checked(i) ? [i] : [])); }

  /** Checks or unchecks an option. */
  toggle(index: number) {
    const option = this.state.options[index];
    if (this.state.disabled || !option || option.disabled) return;
    const on = new Set(this.state.value);
    if (on.has(option.value)) on.delete(option.value); else on.add(option.value);
    const known = this.state.options.map((o) => o.value);
    const value = [...known.filter((v) => on.has(v)), ...[...on].filter((v) => !known.includes(v))];
    this.update({ value, touched: true });
    this.notify('input');
    this.notify('change');
  }

  /** The group is left. */
  commit() { if (!this.state.disabled) this.update({ touched: true }); }

  reset(value: string[]) { this.update({ value: [...new Set(value)], touched: false }); }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required } = this.state;
    return custom(customError) ?? (required && !this.selected.length ? { code: 'required' } : null);
  }

  private update(patch: Partial<CheckboxGroupState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
