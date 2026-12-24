/** State, actions and reactions. Without Lit, without DOM. Opening, moving and searching: shared/list.ts. */
import { ListBehavior, type ListState } from '../shared/list';

export interface SelectState extends ListState {
  value: string;
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the select does not know. */
  customError: string;
  /** The message that is currently shown. */
  error: string;
}
export type Reaction = 'input' | 'change';

export class SelectBehavior extends ListBehavior<SelectState> {
  state: SelectState = {
    options: [], value: '', open: false, active: -1, required: false, disabled: false, touched: false, customError: '', error: '',
  };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure(patch: Partial<Pick<SelectState, 'options' | 'value' | 'required' | 'disabled' | 'customError'>>) {
    this.update(patch);
    this.settle();
  }

  /** Index of the selected option, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => o.value === this.state.value); }

  /** Selects an option and closes the menu. Without an index: the active option. */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || option?.disabled) return;
    const changed = option !== undefined && option.value !== this.state.value;
    if (changed) this.update({ value: option.value });
    this.close();
    if (!changed) return;
    this.notify('input');
    this.notify('change');
  }

  /** The select is left. */
  commit() {
    if (this.state.disabled) return;
    this.close();
    this.update({ touched: true });
  }

  reset(value: string) {
    this.close();
    this.update({ value, touched: false });
  }

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string {
    const { customError, required, value } = this.state;
    return customError || (required && !value ? 'Required field' : '');
  }

  protected get start(): number { return this.enabled.includes(this.selected) ? this.selected : super.start; }

  protected update(patch: Partial<SelectState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : '';
    this.notify();
  }
}
