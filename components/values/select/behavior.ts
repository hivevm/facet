/**
 * State, actions and reactions. Without Lit, without DOM. Opening, moving and searching:
 * shared/list.ts.
 */
import { ListBehavior, type ListState } from '../../shared/list';
import { inOrder, toggled } from '../../shared/option';
import { custom, type Problem } from '../../shared/problem';

export interface SelectState extends ListState {
  /** The first of the values, empty without one. */
  value: string;
  /** Values of the selected options, in their order. Without multiple at most one. */
  values: string[];
  /** Several options can be selected. The menu stays open on selection. */
  multiple: boolean;
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the select does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
/** values takes precedence over value. */
export type SelectConfig = Pick<SelectState, 'options' | 'value' | 'values' | 'multiple' | 'required' | 'disabled' | 'customError'>;

export class SelectBehavior extends ListBehavior<SelectState> {
  state: SelectState = {
    options: [], value: '', values: [], multiple: false, open: false, active: -1, required: false, disabled: false, touched: false, customError: '', error: null,
  };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure({ value, values, ...patch }: Partial<SelectConfig>) {
    Object.assign(this.state, patch);
    const next = values ?? (value === undefined ? this.state.values : value ? [value] : []);
    this.update(this.choose(next));
    this.settle();
  }

  /** Index of the first selected option, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => this.state.values.includes(o.value)); }

  /** Whether the option at an index is selected. */
  isSelected(index: number): boolean {
    const option = this.state.options[index];
    return !!option && this.state.values.includes(option.value);
  }

  /**
   * Selects an option and closes the menu. With multiple: selects or deselects it, the menu stays
   * open. Without an index: the active option.
   */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || option?.disabled) return;
    if (this.state.multiple) {
      if (!option) return;
      this.update({ ...this.choose(toggled(this.state.options, this.state.values, option.value)), active: index });
      this.notify('input');
      this.notify('change');
      return;
    }
    const changed = option !== undefined && option.value !== this.state.value;
    if (changed) this.update({ value: option.value, values: [option.value] });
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

  reset(values: string | string[]) {
    this.close();
    this.update({ ...this.choose(typeof values === 'string' ? (values ? [values] : []) : values), touched: false });
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required, values } = this.state;
    return custom(customError) ?? (required && !values.length ? { code: 'required' } : null);
  }

  protected get start(): number { return this.enabled.includes(this.selected) ? this.selected : super.start; }

  /** value and values for a list of values. Without multiple only the first one. */
  private choose(values: readonly string[]): Pick<SelectState, 'value' | 'values'> {
    const all = inOrder(this.state.options, values);
    const chosen = this.state.multiple ? all : all.slice(0, 1);
    return { value: chosen[0] ?? '', values: chosen };
  }

  protected update(patch: Partial<SelectState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
