/**
 * State, actions and reactions. Without Lit, without DOM. Typing, filtering, choosing and removing:
 * the option field with multiple.
 */
import { FieldOptionBehavior, type FieldOptionConfig } from '../field-option/behavior';

export { type FieldOptionState as AreaChipState, type Reaction } from '../field-option/behavior';
/** Like the option field, without multiple: a chip area always takes several values. */
export type AreaChipConfig = Omit<FieldOptionConfig, 'multiple'>;

export class AreaChipBehavior extends FieldOptionBehavior {
  configure(patch: Partial<AreaChipConfig>) { super.configure({ ...patch, multiple: true }); }
}
