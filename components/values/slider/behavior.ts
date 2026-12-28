/** State, actions and reactions. Without Lit, without DOM. */
export interface SliderState { value: number; min: number; max: number; step: number; disabled: boolean }
export type Reaction = 'input' | 'change';

export class SliderBehavior {
  state: SliderState = { value: 0, min: 0, max: 100, step: 1, disabled: false };
  private committed = 0;

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<SliderState>) {
    const before = this.state.value;
    Object.assign(this.state, patch);
    this.state.value = this.fit(this.state.value);
    if (this.state.value !== before) this.committed = this.state.value;
    this.notify();
  }

  input(value: number) {
    const next = this.fit(value);
    if (this.state.disabled || next === this.state.value) return;
    this.state.value = next;
    this.notify();
    this.notify('input');
  }

  /** The handle was released, or a key was pressed. */
  commit() {
    if (this.state.disabled || this.state.value === this.committed) return;
    this.committed = this.state.value;
    this.notify('change');
  }

  reset(value: number) { this.configure({ value }); }

  /** Position from 0 to 1. */
  get fraction(): number {
    const { value, min, max } = this.state;
    return max > min ? (value - min) / (max - min) : 0;
  }

  private fit(value: number): number { return fit(value, this.state); }
}

/**
 * Nearest allowed value within min and max. Steps count from the minimum, with step 0 every value
 * is allowed.
 */
export function fit(value: number, { min, max, step }: Pick<SliderState, 'min' | 'max' | 'step'>): number {
  if (!Number.isFinite(value) || max <= min) return min;
  const limited = Math.max(min, Math.min(max, value));
  if (!(step > 0)) return limited;
  const last = Math.floor((max - min) / step + 1e-9), steps = Math.min(last, Math.round((limited - min) / step));
  // Without the rounding errors of decimal steps: 0.3 instead of 0.30000000000000004.
  return Number((min + steps * step).toFixed(10));
}
