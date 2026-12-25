/** State, actions and reactions. Without Lit, without DOM. Opening and moving: shared/list.ts. */
import { ListBehavior, type ListState } from '../shared/list';
import { custom, type Problem } from '../shared/problem';

export interface ComboboxState extends ListState {
  /** Value of the chosen option. With free: also a text that is none of the options. */
  value: string;
  /** What is in the input. */
  text: string;
  /** The text that the options are filtered by. Empty: all options. */
  query: string;
  /** Accepts a text that is none of the options as value. */
  free: boolean;
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the combobox does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
export type ComboboxConfig = Pick<ComboboxState, 'options' | 'value' | 'free' | 'required' | 'disabled' | 'customError'>;

/** For comparing texts: without case and accents, so that "e" also finds "É". */
export const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export class ComboboxBehavior extends ListBehavior<ComboboxState> {
  state: ComboboxState = {
    options: [], value: '', text: '', query: '', free: false, open: false, active: -1,
    required: false, disabled: false, touched: false, customError: '', error: null,
  };
  /** Value at the last change event. */
  private committed = '';
  /** Whether the text was typed and is not completed yet. */
  private typing = false;

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure({ value, ...patch }: Partial<ComboboxConfig>) {
    Object.assign(this.state, patch);
    if (value !== undefined && value !== this.state.value) {
      this.state.value = this.committed = value;
      this.typing = false;
      this.show(false);
    } else if (!this.typing) this.show(true);
    this.update({});
    this.settle();
  }

  /** Index of the chosen option, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => o.value === this.state.value); }

  /** Indices of the options that contain the query, in their order. */
  get visible(): number[] {
    const query = fold(this.state.query.trim());
    return this.state.options.flatMap((o, i) => (fold(o.label).includes(query) ? [i] : []));
  }

  /** Typing filters the options and opens the list, as long as some of them contain the text. */
  input(text: string) {
    if (this.state.disabled) return;
    this.typing = true;
    this.state.query = text;
    this.update({ text });
    if (!this.state.open) this.open();
    else if (this.enabled.length) this.update({ active: this.start });
    this.settle();
  }

  /** Shows all options, or with typed text those that contain it. */
  open() {
    if (!this.state.open) this.state.query = this.typing ? this.state.text : '';
    super.open();
  }

  /** Chooses an option and closes the list. Without an index: the active option. */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || !option || option.disabled) return;
    this.typing = false;
    this.close();
    this.change(option.value, option.label);
  }

  /** The combobox is left. A typed text becomes the option with this label, with free also a value of its own. */
  commit() {
    if (this.state.disabled) return;
    this.close();
    if (this.typing) {
      this.typing = false;
      const text = this.state.text.trim();
      const option = this.state.options.find((o) => !o.disabled && fold(o.label) === fold(text));
      if (option) this.change(option.value, option.label);
      else this.change(this.state.free ? text : '', text);
    }
    this.update({ touched: true });
  }

  /** Empties the input and leaves the list closed. Completed with commit(), like typing. */
  clear() {
    if (this.state.disabled || !this.state.text) return;
    this.typing = true;
    this.state.query = '';
    this.close();
    this.update({ text: '' });
  }

  reset(value: string) {
    this.close();
    this.typing = false;
    this.state.value = this.committed = value;
    this.show(false);
    this.update({ touched: false });
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required, value, text, free } = this.state;
    if (customError) return custom(customError);
    if (!free && !value && text.trim()) return { code: 'notInList' };
    return required && !value ? { code: 'required' } : null;
  }

  /** The chosen option first, otherwise the first one. With typed text in a free combobox, none: Enter keeps the text. */
  protected get start(): number {
    const { enabled } = this;
    if (enabled.includes(this.selected)) return this.selected;
    return this.typing && this.state.free ? -1 : enabled[0] ?? -1;
  }

  /** Only options that contain the query can be active. */
  protected get enabled(): number[] { return this.visible.filter((i) => !this.state.options[i]!.disabled); }

  /** Text for the value. keep: a text that is none of the options stays, as long as there is no value. */
  private show(keep: boolean) {
    const { options, value, free, text } = this.state;
    const option = options[this.selected];
    this.state.text = option ? option.label : free ? value : keep && !value ? text : '';
  }

  private change(value: string, text: string) {
    this.update({ value, text });
    if (value === this.committed) return;
    this.committed = value;
    this.notify('input');
    this.notify('change');
  }

  protected update(patch: Partial<ComboboxState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
