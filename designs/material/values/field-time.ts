import design from './field-time.json';
import { FieldTimeElement } from '../../../components/values/field-time/element';
import { icons } from '../icons';
import { fieldStyles, sideStyles } from '../field';
import { pickerFieldStyles } from '../picker-field';
import { timePicker, timePickerStyles } from '../time-picker';

const d = design.sizes.default;

export class H5FieldTime extends FieldTimeElement {
  protected readonly icons = { open: icons.clock };
  protected readonly clearIcon = icons.cancel;
  protected readonly timePicker = timePicker;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), ...timePickerStyles];
}

customElements.define('h5-field-time', H5FieldTime);
