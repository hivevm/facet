/** State, actions and reactions. Without Lit, without DOM. Typing, filtering, choosing and removing: the combobox with multiple. */
import { ComboboxBehavior, type ComboboxConfig } from '../combobox/behavior';

export { type ComboboxState as ChipAreaState, type Reaction } from '../combobox/behavior';
/** Like the combobox, without multiple: a chip area always takes several values. */
export type ChipAreaConfig = Omit<ComboboxConfig, 'multiple'>;

export class ChipAreaBehavior extends ComboboxBehavior {
  configure(patch: Partial<ChipAreaConfig>) { super.configure({ ...patch, multiple: true }); }
}
