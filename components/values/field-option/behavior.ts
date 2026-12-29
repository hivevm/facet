/** State, actions and reactions. Without Lit, without DOM. Opening and moving: shared/list.ts. */
import { ListBehavior, type ListState } from '../../shared/list';
import { fold, inOrder, matching, toggled } from '../../shared/option';
import { custom, type Problem } from '../../shared/problem';

export interface FieldOptionState extends ListState {
  /**
   * Value of the chosen option. With free: also a text that is none of the options. With multiple:
   * the first of the values.
   */
  value: string;
  /** All chosen values. Without multiple at most one. */
  values: string[];
  /** Several values can be chosen. The input is for typing only, the values are shown beside it. */
  multiple: boolean;
  /** What is in the input. */
  text: string;
  /** The text that the options are filtered by. Empty: all options. */
  query: string;
  /** Accepts a text that is none of the options as value. */
  free: boolean;
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the option field does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}
export type Reaction = 'input' | 'change';
/** values takes precedence over value. */
export type FieldOptionConfig = Pick<FieldOptionState, 'options' | 'value' | 'values' | 'multiple' | 'free' | 'required' | 'disabled' | 'customError'>;

export { fold };

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export class FieldOptionBehavior extends ListBehavior<FieldOptionState> {
  state: FieldOptionState = {
    options: [], value: '', values: [], multiple: false, text: '', query: '', free: false, open: false, active: -1,
    required: false, disabled: false, touched: false, customError: '', error: null,
  };
  /** Values at the last change event. */
  private committed: string[] = [];
  /** Whether the text was typed and is not completed yet. */
  private typing = false;

  constructor(private notify: (reaction?: Reaction) => void = () => {}) { super(); }

  configure({ value, values, ...patch }: Partial<FieldOptionConfig>) {
    const switched = patch.multiple !== undefined && patch.multiple !== this.state.multiple;
    Object.assign(this.state, patch);
    const next = values ?? (value === undefined ? undefined : value ? [value] : []);
    if (next !== undefined && !same(next, this.state.values)) {
      this.set(next);
      this.committed = this.state.values;
      this.typing = false;
      this.show(false);
    } else {
      // Without multiple, only the first value stays.
      this.set(this.state.values);
      this.committed = this.state.values;
      if (switched) this.typing = false;
      if (!this.typing) this.show(!switched);
    }
    this.update({});
    this.settle();
  }

  /** Index of the chosen option, with multiple the first one, or -1. */
  get selected(): number { return this.state.options.findIndex((o) => this.state.values.includes(o.value)); }

  /** Whether the option at an index is chosen. */
  isSelected(index: number): boolean {
    const option = this.state.options[index];
    return !!option && this.state.values.includes(option.value);
  }

  /** Labels of the chosen values, for values without an option the value itself. */
  get labels(): string[] {
    return this.state.values.map((v) => this.state.options.find((o) => o.value === v)?.label ?? v);
  }

  /** Indices of the options that contain the query, in their order. */
  get visible(): number[] {
    return matching(this.state.options, this.state.query);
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

  /**
   * Chooses an option and closes the list. With multiple: chooses it or removes it again, empties
   * the input and keeps the list open. Without an index: the active option.
   */
  select(index = this.state.active) {
    const option = this.state.options[index];
    if (this.state.disabled || !option || option.disabled) return;
    this.typing = false;
    if (this.state.multiple) {
      this.state.query = '';
      this.change(toggled(this.state.options, this.state.values, option.value), '');
      this.update({ active: index });
      this.settle();
      return;
    }
    this.close();
    this.change([option.value], option.label);
  }

  /**
   * Takes over the typed text: the option with this label, with free also a value of its own. With
   * multiple it is added and the input emptied. Returns whether it was taken over. A text that is
   * none of the options stays in the input, without free.
   */
  take(): boolean {
    if (this.state.disabled || !this.typing) return false;
    const text = this.state.text.trim();
    const option = this.state.options.find((o) => !o.disabled && fold(o.label) === fold(text));
    const value = option?.value ?? (this.state.free ? text : undefined);
    if (!this.state.multiple) {
      this.typing = false;
      if (option) this.change([option.value], option.label);
      else this.change(this.state.free && text ? [text] : [], text);
      return value !== undefined;
    }
    if (!text) {
      this.typing = false;
      this.update({ text: '' });
      return false;
    }
    if (value === undefined) return false;
    this.typing = false;
    this.state.query = '';
    this.change(inOrder(this.state.options, [...this.state.values, value]), '');
    return true;
  }

  /** The option field is left. The typed text is taken over, see take(). */
  commit() {
    if (this.state.disabled) return;
    this.close();
    this.take();
    // A text that is none of the options stays, it is an error.
    this.typing = false;
    this.update({ touched: true });
  }

  /** Removes a chosen value. */
  remove(value: string) {
    if (this.state.disabled || !this.state.values.includes(value)) return;
    this.change(this.state.values.filter((v) => v !== value), this.state.multiple ? this.state.text : '');
    this.settle();
  }

  /** Whether there is something to clear: a text or a chosen value. */
  get canClear(): boolean { return !this.state.disabled && (this.state.text !== '' || this.state.values.length > 0); }

  /**
   * The clear button: no text, no value, the list closed. Reports input and change at once, like a
   * choice.
   */
  empty() {
    if (!this.canClear) return;
    this.typing = false;
    this.state.query = '';
    this.close();
    this.change([], '');
  }

  /** Empties the input and leaves the list closed. Completed with commit(), like typing. */
  clear() {
    if (this.state.disabled || !this.state.text) return;
    this.typing = true;
    this.state.query = '';
    this.close();
    this.update({ text: '' });
  }

  reset(values: string | string[]) {
    this.close();
    this.typing = false;
    this.set(typeof values === 'string' ? (values ? [values] : []) : values);
    this.committed = this.state.values;
    this.show(false);
    this.update({ touched: false });
  }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required, values, text, free, multiple } = this.state;
    if (customError) return custom(customError);
    if (!free && text.trim() && (multiple ? !this.typing : !values.length)) return { code: 'notInList' };
    return required && !values.length ? { code: 'required' } : null;
  }

  /**
   * The chosen option first, otherwise the first one. With typed text in a free option field, none:
   * Enter keeps the text.
   */
  protected get start(): number {
    const { enabled } = this;
    if (!(this.state.multiple && this.typing) && enabled.includes(this.selected)) return this.selected;
    return this.typing && this.state.free ? -1 : enabled[0] ?? -1;
  }

  /** Only options that contain the query can be active. */
  protected get enabled(): number[] { return this.visible.filter((i) => !this.state.options[i]!.disabled); }

  private set(values: readonly string[]) {
    const all = inOrder(this.state.options, values);
    this.state.values = this.state.multiple ? all : all.slice(0, 1);
    this.state.value = this.state.values[0] ?? '';
  }

  /**
   * Text for the value. keep: a text that is none of the options stays, as long as there is no
   * value. With multiple only a typed text.
   */
  private show(keep: boolean) {
    const { options, value, free, text, multiple } = this.state;
    if (multiple) {
      this.state.text = keep ? text : '';
      return;
    }
    const option = options[this.selected];
    this.state.text = option ? option.label : free ? value : keep && !value ? text : '';
  }

  private change(values: string[], text: string) {
    this.set(values);
    this.update({ text });
    if (same(this.state.values, this.committed)) return;
    this.committed = this.state.values;
    this.notify('input');
    this.notify('change');
  }

  protected update(patch: Partial<FieldOptionState>) {
    Object.assign(this.state, patch);
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
    this.notify();
  }
}
