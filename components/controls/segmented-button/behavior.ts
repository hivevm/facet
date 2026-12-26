/** State, actions and reactions. Everything comes from the common part with the radio group. */
import { ChoiceBehavior, type Reaction } from '../../shared/choice';

export type { Reaction };

export class SegmentedButtonBehavior extends ChoiceBehavior {
  constructor(notify?: (reaction?: Reaction) => void) { super({ options: [], value: '', disabled: false }, notify); }
}
