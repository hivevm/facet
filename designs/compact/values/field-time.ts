import design from './field-time.json';
import { FieldTimeElement } from '../../../components/values/field-time/element';
import { icons } from '../icons';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactPickerFieldStyles } from '../picker-field';
import { compactTimePicker, compactTimePickerStyles } from '../time-picker';

const d = design.sizes.default;

export class H5FieldTime extends FieldTimeElement {
  protected readonly icons = { open: icons.clock };
  protected readonly clearIcon = icons.close;
  protected readonly timePicker = compactTimePicker;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), ...compactTimePickerStyles];
}

customElements.define('h5-field-time', H5FieldTime);
