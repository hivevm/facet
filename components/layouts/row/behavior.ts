/** Behavior of the row: what it reads from its attribute `gap`. Without Lit, without DOM. */
import { positive } from '../../shared/length';

export interface RowState { gap: string | null }

export class RowBehavior {
  private state: RowState = { gap: null };

  configure(state: RowState) { this.state = state; }

  /**
   * The distance between two lines as CSS, or nothing without one. A percentage would be one of the
   * height of the row, which follows from its lines, so it is ignored like any wrong value.
   */
  get lineGap(): string {
    const { gap } = this.state;
    return gap?.includes('%') ? '' : positive(gap) ?? '';
  }
}
