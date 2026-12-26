/** State, actions and reactions. Without Lit, without DOM. See spec/behavior.json. */
import { ToggleBehavior, type ToggleReaction } from '../../shared/toggle';

export class SwitchBehavior extends ToggleBehavior {
  constructor(react?: (reaction: ToggleReaction) => void) { super({ checked: false, disabled: false }, react); }
}
