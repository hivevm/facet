import design from '../spec/design.compact.json';
import { TimeFieldElement } from '../element';
import { icons } from '../../../shared/compact/icons';
import { compactFieldStyles } from '../../../shared/compact/field';
import { compactOptionListStyles } from '../../../shared/compact/option-list';
import { compactPickerFieldStyles } from '../../../shared/compact/picker-field';

const d = design.sizes.default;

export class H5TimeField extends TimeFieldElement {
  protected readonly icons = { open: icons.clock };
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactPickerFieldStyles(d, design.colors), compactOptionListStyles(d.height)];
}

customElements.define('h5-time-field', H5TimeField);
