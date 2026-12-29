/**
 * State, actions and reactions. Without Lit, without DOM. Moving and searching: shared/list.ts, the
 * list is always open.
 */
import { ListBehavior, type ListState } from '../../shared/list';
import type { Option } from '../../shared/option';
import { custom, type Problem } from '../../shared/problem';

/** An option with a second line. */
export interface ListItem extends Option { supporting: string }
export interface ListBoxState extends ListState {
  options: ListItem[];
  /**
   * Values of the selected options, in their order. Values without an option stay at the end.
   * Without multiple: at most one.
   */
  values: string[];
  multiple: boolean;
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the list does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
export type ListBoxConfig = Pick<ListBoxState, 'options' | 'values' | 'multiple' | 'required' | 'disabled' | 'customError'>;

export class ListBoxBehavior extends ListBehavior<ListBoxState> {
  state: ListBoxState = {
    options: [], values: [], multiple: false, open: true, active: -1, required: false, disabled: false, touched: false, customError: '', error: null,
  };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure(patch: Partial<ListBoxConfig>) {
    Object.assign(this.state, patch);
    this.state.values = this.fit(this.state.values);
    this.update({});
    this.settle();
    // Always open, as soon as there is something to choose.
    this.open();
  }

  /** Value of the first selected option, or empty. */
  get value(): string { return this.state.values[0] ?? ''; }

  /** Whether the option at an index is selected. */
  checked(index: number): boolean {
    const option = this.state.options[index];
    return !!option && this.state.values.includes(option.value);
  }

  /** Indices of the selected options. */
  get selected(): number[] { return this.state.options.flatMap((_, i) => (this.checked(i) ? [i] : [])); }

  /**
   * Selects an option, with multiple checks or unchecks it. Without an index: the active option.
   */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || !option || option.disabled) return;
    const { values, multiple } = this.state;
    let next = [option.value];
    if (multiple) {
      const on = new Set(values);
      if (on.has(option.value)) on.delete(option.value); else on.add(option.value);
      const known = this.state.options.map((o) => o.value);
      next = [...known.filter((v) => on.has(v)), ...[...on].filter((v) => !known.includes(v))];
    }
    const changed = next.length !== values.length || next.some((v, i) => v !== values[i]);
    this.update({ values: next, active: index, touched: true });
    if (!changed) return;
    this.notify('input');
    this.notify('change');
  }

  /** The list is left. */
  commit() { if (!this.state.disabled) this.update({ touched: true }); }

  reset(values: string[]) { this.update({ values: this.fit(values), touched: false }); }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required } = this.state;
    return custom(customError) ?? (required && !this.selected.length ? { code: 'required' } : null);
  }

  /** The first selected option, otherwise the first selectable one. */
  protected get start(): number { return this.selected.find((i) => this.enabled.includes(i)) ?? super.start; }

  /** Without duplicates, and without multiple at most one. */
  private fit(values: string[]): string[] {
    const unique = [...new Set(values)];
    return this.state.multiple ? unique : unique.slice(0, 1);
  }

  protected update(patch: Partial<ListBoxState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
