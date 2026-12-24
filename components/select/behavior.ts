/** State, actions and reactions. Without Lit, without DOM. */
export interface SelectOption { value: string; label: string; group: string; disabled: boolean }
export interface SelectState {
  options: SelectOption[];
  value: string;
  open: boolean;
  /** Index of the option that the keyboard is on while the menu is open, otherwise -1. */
  active: number;
  required: boolean;
  disabled: boolean;
  touched: boolean;
  /** Set by the application, for checks the select does not know. */
  customError: string;
  /** The message that is currently shown. */
  error: string;
}
export type Reaction = 'input' | 'change';

/** Pause in ms after which typing starts a new search. */
const SEARCH_PAUSE = 500;

export class SelectBehavior {
  state: SelectState = {
    options: [], value: '', open: false, active: -1, required: false, disabled: false, touched: false, customError: '', error: '',
  };
  private query = '';
  private typedAt = -Infinity;

  constructor(private notify: (reaction?: Reaction) => void = () => {}) {}

  configure(patch: Partial<Pick<SelectState, 'options' | 'value' | 'required' | 'disabled' | 'customError'>>) {
    this.update(patch);
    if (this.state.disabled || !this.enabled.length) this.close();
    else if (this.state.open && !this.enabled.includes(this.state.active)) this.update({ active: this.start });
  }

  /** Index of the selected option, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => o.value === this.state.value); }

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

  /** Selects an option and closes the menu. Without an index: the active option. */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || option?.disabled) return;
    const changed = option !== undefined && option.value !== this.state.value;
    if (changed) this.update({ value: option.value });
    this.close();
    if (!changed) return;
    this.notify('input');
    this.notify('change');
  }

  /** true while a typed character still belongs to the previous ones. */
  searching(now = Date.now()): boolean { return this.query !== '' && now - this.typedAt < SEARCH_PAUSE; }

  /** Goes to the next option that starts with the typed characters. Opens the menu if necessary. */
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

  /** The select is left. */
  commit() {
    if (this.state.disabled) return;
    this.close();
    this.update({ touched: true });
  }

  reset(value: string) {
    this.close();
    this.update({ value, touched: false });
  }

  /** Error message, regardless of whether it is shown yet. */
  get problem(): string {
    const { customError, required, value } = this.state;
    return customError || (required && !value ? 'Required field' : '');
  }

  private get enabled(): number[] {
    return this.state.options.flatMap((o, i) => (o.disabled ? [] : [i]));
  }
  /** Active option when the menu opens. */
  private get start(): number {
    return this.enabled.includes(this.selected) ? this.selected : this.enabled[0] ?? -1;
  }

  private update(patch: Partial<SelectState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : '';
    this.notify();
  }
}
