import design from '../spec/design.compact.json';
import { FieldTimeElement } from '../element';
import { icons } from '../../../shared/compact/icons';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { compactPickerFieldStyles } from '../../../shared/compact/picker-field';
import { compactTimePicker, compactTimePickerStyles } from '../../../shared/compact/time-picker';

const d = design.sizes.default;

export class H5FieldTime extends FieldTimeElement {
  protected readonly icons = { open: icons.clock };
  protected readonly clearIcon = icons.close;
  protected readonly timePicker = compactTimePicker;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), ...compactTimePickerStyles];
}

customElements.define('h5-field-time', H5FieldTime);
