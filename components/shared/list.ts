/** Open list with one active option: common part of select and menu. Without Lit, without DOM. */
import type { Option } from './option';

export interface ListState {
  options: Option[];
  open: boolean;
  /** Index of the option that the keyboard is on while the list is open, otherwise -1. */
  active: number;
  disabled: boolean;
}

/** Pause in ms after which typing starts a new search. */
const SEARCH_PAUSE = 500;

export abstract class ListBehavior<S extends ListState> {
  abstract state: S;
  private query = '';
  private typedAt = -Infinity;

  /** Changes the state and reports it. */
  protected abstract update(patch: Partial<ListState>): void;

  /** Active option when the list opens. */
  protected get start(): number { return this.enabled[0] ?? -1; }

  open() {
    if (this.state.disabled || this.state.open || !this.enabled.length) return;
    this.update({ open: true, active: this.start });
  }

  close() {
    this.query = '';
    if (this.state.open) this.update({ open: false, active: -1 });
  }

  toggle() { if (this.state.open) this.close(); else this.open(); }

  /** Moves the active option by a number of selectable options, stops at both ends. */
  move(steps: number) {
    const { enabled } = this;
    if (!this.state.open || !enabled.length) return;
    const at = enabled.indexOf(this.state.active) + steps;
    this.update({ active: enabled[Math.max(0, Math.min(enabled.length - 1, at))]! });
  }

  /** true while a typed character still belongs to the previous ones. */
  searching(now = Date.now()): boolean { return this.query !== '' && now - this.typedAt < SEARCH_PAUSE; }

  /** Goes to the next option that starts with the typed characters. Opens the list if necessary. */
  search(char: string, now = Date.now()) {
    if (this.state.disabled) return;
    const query = (this.searching(now) ? this.query : '') + char.toLowerCase();
    this.open();
    this.query = query;
    this.typedAt = now;
    // The same character again goes through all options that start with it.
    const same = [...query].every((c) => c === query[0]);
    const text = same ? query[0]! : query;
    const { enabled } = this;
    const from = enabled.indexOf(this.state.active) + (same ? 1 : 0);
    const found = [...enabled.slice(from), ...enabled.slice(0, from)]
      .find((i) => this.state.options[i]!.label.toLowerCase().startsWith(text));
    if (found !== undefined) this.update({ active: found });
  }

  /**
   * After a change of the options: closes a list without any, keeps the active option selectable.
   */
  protected settle() {
    if (this.state.disabled || !this.enabled.length) this.close();
    else if (this.state.open && !this.enabled.includes(this.state.active)) this.update({ active: this.start });
  }

  protected get enabled(): number[] {
    return this.state.options.flatMap((o, i) => (o.disabled ? [] : [i]));
  }
}
