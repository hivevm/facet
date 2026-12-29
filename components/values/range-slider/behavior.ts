/**
 * State, actions and reactions. Without Lit, without DOM. Limits and steps: fit() of the slider.
 */
import { fit } from '../slider/behavior';

export interface RangeSliderState { start: number; end: number; min: number; max: number; step: number; disabled: boolean }
export type Reaction = 'input' | 'change';
/** One of the two handles. */
export type Handle = 'start' | 'end';

export class RangeSliderBehavior {
  state: RangeSliderState = { start: 0, end: 100, min: 0, max: 100, step: 1, disabled: false };
  private committed = { start: 0, end: 100 };

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  /** Values of the application. Swapped if start lies after end. */
  configure(patch: Partial<RangeSliderState>) {
    Object.assign(this.state, patch);
    const a = fit(this.state.start, this.state), b = fit(this.state.end, this.state);
    [this.state.start, this.state.end] = a <= b ? [a, b] : [b, a];
    this.committed = { start: this.state.start, end: this.state.end };
    this.notify();
  }

  /** Moves a handle. It stops at the other one. */
  input(handle: Handle, value: number) {
    const { start, end, disabled } = this.state;
    const next = Math.min(Math.max(fit(value, this.state), handle === 'end' ? start : -Infinity), handle === 'start' ? end : Infinity);
    if (disabled || next === this.state[handle]) return;
    this.state[handle] = next;
    this.notify();
    this.notify('input');
  }

  /** A handle was released, or a key was pressed. */
  commit() {
    const { start, end, disabled } = this.state;
    if (disabled || (start === this.committed.start && end === this.committed.end)) return;
    this.committed = { start, end };
    this.notify('change');
  }

  /** A press on the track: the nearest handle goes there. Returns it. */
  press(value: number): Handle {
    const { start, end } = this.state, at = fit(value, this.state);
    const handle: Handle = at > end || (at >= start && at - start > end - at) ? 'end' : 'start';
    this.input(handle, at);
    this.commit();
    return handle;
  }

  reset(start: number, end: number) { this.configure({ start, end }); }

  /** Position of a handle from 0 to 1. */
  fraction(handle: Handle): number {
    const { min, max } = this.state;
    return max > min ? (this.state[handle] - min) / (max - min) : 0;
  }
}
