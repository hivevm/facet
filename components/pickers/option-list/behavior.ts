/**
 * State, actions and reactions of the option list: options, the chosen ones, a text that filters them, and the option the keyboard is on.
 * Without Lit, without DOM. Moving and searching: shared/list.ts.
 */
import { ListBehavior, type ListState } from '../../shared/list';
import { inOrder, matching, toggled } from '../../shared/option';

/** input and change when the chosen options change. */
export type Reaction = 'input' | 'change';

export interface OptionListState extends ListState {
  /** The first of the values, empty without one. */
  value: string;
  /** Values of the chosen options, in their order. Without multiple at most one. */
  values: string[];
  /** Several options can be chosen. */
  multiple: boolean;
  /** Only options whose label contains it are shown. Empty: all. */
  query: string;
  /** Set by a field: it moves the active option, the list only shows it. */
  controlled: boolean;
}
/** values takes precedence over value. active: only with controlled. */
export type OptionListConfig = Pick<OptionListState, 'options' | 'value' | 'values' | 'multiple' | 'query' | 'disabled' | 'controlled' | 'active'>;

export class OptionListBehavior extends ListBehavior<OptionListState> {
  state: OptionListState = {
    options: [], value: '', values: [], multiple: false, query: '', controlled: false, open: true, active: -1, disabled: false,
  };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure({ value, values, active, ...patch }: Partial<OptionListConfig>) {
    Object.assign(this.state, patch);
    const next = values ?? (value === undefined ? this.state.values : value ? [value] : []);
    const before = this.state.values.join('\n');
    Object.assign(this.state, this.choose(next));
    // New values from outside: the active option goes to them.
    const moved = before !== this.state.values.join('\n');
    if (this.state.controlled) {
      if (active !== undefined) this.state.active = active;
      this.update({ open: true });
      return;
    }
    // On its own, the list is always open, and an option is active as long as one can be chosen.
    const { enabled } = this, { disabled } = this.state;
    const at = disabled || !enabled.length ? -1 : enabled.includes(this.state.active) && !moved ? this.state.active : this.start;
    this.update({ open: !disabled, active: at });
  }

  /** Indices of the options that are shown: those that contain the query. */
  get visible(): number[] { return matching(this.state.options, this.state.query); }

  /** Index of the first chosen option, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => this.state.values.includes(o.value)); }

  isSelected(index: number): boolean {
    const option = this.state.options[index];
    return !!option && this.state.values.includes(option.value);
  }

  /** Chooses an option, with multiple chooses it or removes it again. Without an index: the active option. */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || !option || option.disabled || !this.visible.includes(index)) return;
    const values = this.state.multiple ? toggled(this.state.options, this.state.values, option.value) : [option.value];
    const changed = values.join('\n') !== this.state.values.join('\n');
    this.update({ ...this.choose(values), active: index });
    if (!changed) return;
    this.notify('input');
    this.notify('change');
  }

  /** On its own the list stays open. */
  close() {}

  /** The chosen option first, otherwise the first one that can be chosen. */
  protected get start(): number { return this.enabled.includes(this.selected) ? this.selected : super.start; }

  /** Only shown options can be active. */
  protected get enabled(): number[] { return this.visible.filter((i) => !this.state.options[i]!.disabled); }

  private choose(values: readonly string[]): Pick<OptionListState, 'value' | 'values'> {
    const all = inOrder(this.state.options, values);
    const chosen = this.state.multiple ? all : all.slice(0, 1);
    return { value: chosen[0] ?? '', values: chosen };
  }

  protected update(patch: Partial<OptionListState>) {
    Object.assign(this.state, patch);
    this.notify();
  }
}
