/** State, actions and reactions. Without Lit, without DOM. */

/**
 * A part of the path: a link with href, or an action with value. The last part is the current one
 * and no action.
 */
export interface Part {
  label: string;
  /** The value of an <option>, the href of an <a>. Given with action. */
  value: string;
  /** Only for a link. */
  href: string | null;
  target: string;
}

export interface BreadcrumbsState {
  parts: Part[];
  /**
   * The indices of the parts folded into the menu between the first and the last part, in order.
   */
  folded: number[];
}

/**
 * The widths that folding depends on, in pixels: of every part with its separator, of the button
 * with the folded parts, and of the row.
 */
export interface Widths { parts: number[]; more: number; available: number }

export class BreadcrumbsBehavior {
  state: BreadcrumbsState = { parts: [], folded: [] };

  configure({ parts }: { parts: Part[] }) {
    this.state.parts = parts;
    this.state.folded = [];
  }

  get current(): number { return this.state.parts.length - 1; }

  /**
   * Folds the fewest parts that make the path fit its row, from the second part on: the first and
   * the last part stay, as do those nearest the last. A path of fewer than three parts has nothing
   * to fold; one that does not fit even then is cut at its end.
   */
  fold({ parts, more, available }: Widths): number[] {
    const n = parts.length, sum = (from: number, to: number) => parts.slice(from, to).reduce((a, b) => a + b, 0);
    let folded: number[] = [];
    if (n >= 3 && sum(0, n) > available) {
      let k = 2;
      while (k < n - 1 && parts[0]! + more + sum(k, n) > available) k++;
      folded = Array.from({ length: k - 1 }, (_, i) => i + 1);
    }
    this.state.folded = folded;
    return folded;
  }

  /** Whether a part can be chosen: every part but the current one. */
  actionable(index: number): boolean { return index >= 0 && index < this.current; }
}
