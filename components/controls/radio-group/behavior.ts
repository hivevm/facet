/** State, actions and reactions. Without Lit, without DOM. Selecting and moving: shared/choice.ts. */
import { ChoiceBehavior, type ChoiceState, type Reaction } from '../../shared/choice';
import { custom, type Problem } from '../../shared/problem';

export interface RadioGroupState extends ChoiceState {
  required: boolean;
  touched: boolean;
  /** Set by the application, for checks the radio group does not know. */
  customError: string;
  /** The problem that is currently shown. */
  error: Problem | null;
}

export class RadioGroupBehavior extends ChoiceBehavior<RadioGroupState> {
  constructor(notify?: (reaction?: Reaction) => void) {
    super({ options: [], value: '', disabled: false, required: false, touched: false, customError: '', error: null }, notify);
  }

  /** The group is left. */
  commit() { if (!this.state.disabled) this.configure({ touched: true }); }

  reset(value: string) { this.configure({ value, touched: false }); }

  /** Error, regardless of whether it is shown yet. */
  get problem(): Problem | null {
    const { customError, required } = this.state;
    return custom(customError) ?? (required && this.selected < 0 ? { code: 'required' } : null);
  }

  protected changed() {
    const { touched, customError, disabled } = this.state;
    this.state.error = !disabled && (touched || customError) ? this.problem : null;
  }
}
