/** State, actions and reactions. Without Lit, without DOM. Typing, checks and counter: shared/text.ts. */
import { TextBehavior } from '../../shared/text';

export class TextFieldBehavior extends TextBehavior {
  /** Empties the field for the user. Completed with commit(), like any other input. */
  clear() { if (this.canClear) this.input(''); }

  get canClear(): boolean { return !this.state.disabled && this.state.value !== ''; }
}
