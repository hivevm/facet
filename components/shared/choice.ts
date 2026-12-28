/**
 * One choice out of several visible options: common part of segmented button, radio area and tabs.
 * Without Lit, without DOM.
 */
import type { Option } from './option';

export interface ChoiceState { options: Option[]; value: string; disabled: boolean }
export type Reaction = 'input' | 'change';

export class ChoiceBehavior<S extends ChoiceState = ChoiceState> {
  constructor(public state: S, private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<S>) {
    Object.assign(this.state, patch);
    this.changed();
    this.notify();
  }

  /** Index of the selected option, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => o.value === this.state.value); }

  /**
   * Index of the option that Tab leads to: the selected one, otherwise the first selectable one.
   */
  get entry(): number {
    return this.enabled.includes(this.selected) ? this.selected : this.enabled[0] ?? -1;
  }

  select(index: number) {
    const option = this.state.options[index];
    if (!option || option.disabled || this.state.disabled || option.value === this.state.value) return;
    this.configure({ value: option.value } as Partial<S>);
    this.notify('input');
    this.notify('change');
  }

  /**
   * Selects the next (1) or previous (-1) selectable option, continues at the other end. Infinity:
   * the last one, -Infinity: the first one.
   */
  move(step: number, from = this.entry) {
    const { enabled } = this;
    const at = enabled.indexOf(from);
    if (at < 0) return;
    this.select(Number.isFinite(step) ? enabled[(at + step + enabled.length) % enabled.length]! : enabled.at(step > 0 ? -1 : 0)!);
  }

  reset(value: string) { this.configure({ value } as Partial<S>); }

  /** For further state that depends on the others, before it is reported. */
  protected changed() {}

  private get enabled(): number[] {
    return this.state.options.flatMap((o, i) => (o.disabled ? [] : [i]));
  }
}
