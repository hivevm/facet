/**
 * State, actions and reactions. Without Lit, without DOM. The entries are elements of the page, the
 * list only leads the keyboard.
 */

/** Where the keyboard was: the value of the entry and its position among all entries. */
export interface Place { value: string; index: number }

export const STEPS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, Home: -Infinity, End: Infinity };

/**
 * A place of the arrow keys as the stop of the Tab key sees it (CMP-entry-list-and-breadcrumbs): a
 * key that stays when the page draws the list again, such as the value of an entry, and whether it
 * is current.
 */
export interface Stop { key: string; current: boolean }

export class EntryListBehavior {
  /** The entry the keyboard was on last, while the focus is in the list. */
  place: Place | null = null;
  /**
   * With roving: the key of the place that took the focus last, or null where the stop follows the
   * current place.
   */
  stop: string | null = null;
  /** The key of the current entry when the stop was last chosen. */
  private current: string | null = null;

  /**
   * The entry that a key leads to from index, among count entries: one down or up, the first or the
   * last. It does not wrap.
   */
  move(key: string, index: number, count: number): number {
    const step = STEPS[key];
    if (step === undefined || !count) return -1;
    return Math.min(count - 1, Math.max(0, index + step));
  }

  /**
   * The stop of the Tab key among the places, with roving (CMP-entry-list-and-breadcrumbs): the one
   * that took the focus last, kept by its key, else the current place, else the first. current is
   * the key of the current entry: another one, marked while the focus is outside the list, takes
   * the stop. -1 without places.
   */
  rove(places: readonly Stop[], current: string | null, inside: boolean): number {
    // An empty list, as while the page loads, leaves the stop for the entries that come.
    if (!places.length) return -1;
    if (current !== this.current) {
      this.current = current;
      if (current !== null && !inside) this.stop = null;
    }
    const kept = this.stop === null ? -1 : places.findIndex((p) => p.key === this.stop);
    if (kept >= 0) return kept;
    this.stop = null;
    return Math.max(0, places.findIndex((p) => p.current));
  }

  /**
   * The entry to give the focus back to when the entry that had it is gone: the one with the same
   * value, as a page that draws its entries again puts a new element in place of the old one, else
   * the one now in its place, else the last. -1 without entries.
   */
  restore(values: readonly string[]): number {
    if (!this.place || !values.length) return -1;
    const same = this.place.value ? values.indexOf(this.place.value) : -1;
    return same >= 0 ? same : Math.min(this.place.index, values.length - 1);
  }
}

/**
 * The tokens of aria-current that current may give (#53): location for the place read now, as the
 * heading in view of a document. current alone gives page for a link and true otherwise.
 */
export type CurrentToken = 'page' | 'step' | 'location' | 'date' | 'time' | 'true';

/**
 * The attribute current: absent or "false" is false, empty or "true" is true, another token stays
 * as it is.
 */
export function readCurrent(attribute: string | null): boolean | CurrentToken {
  if (attribute === null || attribute === 'false') return false;
  return attribute === '' || attribute === 'true' ? true : attribute as CurrentToken;
}

/** The level of an entry, a whole number from 1 to 6, or none without one. */
export function depth(level: number | null | undefined): number | null {
  const n = Math.round(Number(level));
  return level === null || level === undefined || !Number.isFinite(n) ? null : Math.min(6, Math.max(1, n));
}
