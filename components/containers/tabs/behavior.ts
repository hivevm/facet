/**
 * State, actions and reactions. Without Lit, without DOM. Selecting and moving: shared/choice.ts.
 */
import { ChoiceBehavior, type Reaction } from '../../shared/choice';

export class TabsBehavior extends ChoiceBehavior {
  constructor(notify?: (reaction?: Reaction) => void) { super({ options: [], value: '', disabled: false }, notify); }

  /** One tab is always selected. */
  protected changed() {
    const { state } = this;
    if (state.options.length && this.selected < 0) state.value = (state.options.find((o) => !o.disabled) ?? state.options[0]!).value;
  }
}
