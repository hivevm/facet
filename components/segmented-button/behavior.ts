/** State, actions and reactions. Without Lit, without DOM. */
import type { Option } from '../shared/options';

export interface SegmentedButtonState { options: Option[]; value: string; disabled: boolean }
export type Reaction = 'input' | 'change';

export class SegmentedButtonBehavior {
  state: SegmentedButtonState = { options: [], value: '', disabled: false };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<SegmentedButtonState>) {
    Object.assign(this.state, patch);
    this.notify();
  }

  /** Index of the selected segment, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => o.value === this.state.value); }

  /** Index of the segment that Tab leads to: the selected one, otherwise the first selectable one. */
  get entry(): number {
    return this.enabled.includes(this.selected) ? this.selected : this.enabled[0] ?? -1;
  }

  select(index: number) {
    const option = this.state.options[index];
    if (!option || option.disabled || this.state.disabled || option.value === this.state.value) return;
    this.configure({ value: option.value });
    this.notify('input');
    this.notify('change');
  }

  /** Selects the next (1) or previous (-1) selectable segment, continues at the other end. */
  move(step: 1 | -1, from = this.entry) {
    const { enabled } = this;
    const at = enabled.indexOf(from);
    if (at >= 0) this.select(enabled[(at + step + enabled.length) % enabled.length]!);
  }

  reset(value: string) { this.configure({ value }); }

  private get enabled(): number[] {
    return this.state.options.flatMap((o, i) => (o.disabled ? [] : [i]));
  }
}
