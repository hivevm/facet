/**
 * The completions of a text field or text area (CMP-text-completions-and-suggestion): the options
 * the page gives, whether their list shows, and the option marked. Without Lit, without DOM. The
 * page sets the options as the text changes; the list does not filter them.
 */
import { ListBehavior, type ListState } from './list';
import type { Option } from './option';

export interface CompletionsState extends ListState {
  /** Whether the input has the focus. */
  focused: boolean;
  /**
   * Closed until the next input: on taking the focus, by Escape, or by a taken option. A list does
   * not open where one only passes through.
   */
  dismissed: boolean;
}
export type CompletionsConfig = Pick<CompletionsState, 'options' | 'disabled'>;

const same = (a: readonly Option[], b: readonly Option[]) => a.length === b.length
  && a.every((o, i) => o.value === b[i]!.value && o.label === b[i]!.label && o.group === b[i]!.group && o.disabled === b[i]!.disabled);

export class CompletionsBehavior extends ListBehavior<CompletionsState> {
  state: CompletionsState = { options: [], open: false, active: -1, disabled: false, focused: false, dismissed: true };

  constructor(private readonly notify: () => void = () => {}) { super(); }

  protected update(patch: Partial<CompletionsState>) {
    Object.assign(this.state, patch);
    this.notify();
  }

  /**
   * New options mark the first one again (CMP-text-completions-and-suggestion §3). disabled: also
   * read-only.
   */
  configure(patch: Partial<CompletionsConfig>) {
    const changed = !!patch.options && !same(patch.options, this.state.options);
    Object.assign(this.state, patch);
    this.sync(changed);
  }

  /** The input took or lost the focus. Either closes the list until the next input. */
  focus(focused: boolean) {
    Object.assign(this.state, { focused, dismissed: true });
    this.sync(false);
  }

  /** Escape, or a taken option: closed until the next character typed. */
  dismiss() {
    this.state.dismissed = true;
    this.sync(false);
  }

  /** An input, such as a character typed: a closed list shows again. */
  typed() {
    this.state.dismissed = false;
    this.sync(false);
  }

  /** The value of the option, by default the one marked, or null when the list shows none. */
  take(index = this.state.active): string | null {
    const option = this.state.options[index];
    return this.state.open && option && !option.disabled ? option.value : null;
  }

  /** Shows the list while the input has the focus and there is an option. */
  private sync(changed: boolean) {
    const s = this.state, open = s.focused && !s.disabled && !s.dismissed && this.enabled.length > 0;
    const active = !open ? -1 : changed || !s.open || !this.enabled.includes(s.active) ? this.start : s.active;
    if (open !== s.open || active !== s.active) this.update({ open, active });
    else if (changed) this.notify();
  }
}
