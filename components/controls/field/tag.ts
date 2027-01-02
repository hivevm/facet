/** The general field as the framework registers it, `h5-field`, the same in every design. */
import { GeneralFieldElement } from './element';

export type { FieldControl, FieldOption, FieldType, FieldValue, Range } from './element';

export class H5Field extends GeneralFieldElement {}

customElements.define('h5-field', H5Field);
