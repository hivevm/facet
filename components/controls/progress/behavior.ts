/**
 * State. Without Lit, without DOM. A progress indicator only shows something, so it has no actions
 * or reactions.
 */
export interface ProgressState {
  /** null: how long it takes is not known. */
  value: number | null;
  max: number;
}

export class ProgressBehavior {
  state: ProgressState = { value: null, max: 100 };

  configure(patch: Partial<ProgressState>) { Object.assign(this.state, patch); }

  /** Completed part from 0 to 1. null: not known. */
  get fraction(): number | null {
    const { value, max } = this.state;
    if (value === null || !Number.isFinite(value) || !(max > 0)) return null;
    return Math.max(0, Math.min(1, value / max));
  }
}
