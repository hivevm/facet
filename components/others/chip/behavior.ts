/** State, actions and reactions. Without Lit, without DOM. Selecting: shared/toggle.ts. */
import { ToggleBehavior, type ToggleReaction, type ToggleState } from '../../shared/toggle';

/** checked: whether it is selected. */
export interface ChipState extends ToggleState { selectable: boolean; removable: boolean }
export type Reaction = ToggleReaction | 'remove';

export class ChipBehavior extends ToggleBehavior<ChipState> {
  constructor(private notify: (reaction: Reaction) => void = () => {}) {
    super({ checked: false, disabled: false, selectable: false, removable: false }, notify);
  }

  /**
   * A chip that only stands for something is no button: all that can be done with it is to remove
   * it.
   */
  get pressable(): boolean { return this.state.selectable || !this.state.removable; }

  /** false: disabled, the click must not be passed on. */
  press(): boolean { return this.state.selectable ? this.toggle() : !this.state.disabled; }

  /** Asks to remove it. The application decides and removes the element. */
  remove() { if (this.state.removable && !this.state.disabled) this.notify('remove'); }
}
