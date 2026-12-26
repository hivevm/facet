import design from '../spec/design.json';
import { FieldTimeElement } from '../element';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { timePicker, timePickerStyles } from '../../../shared/material/time-picker';

const d = design.sizes.default;

export class H5FieldTime extends FieldTimeElement {
  protected readonly icons = { open: icons.clock };
  protected readonly clearIcon = icons.cancel;
  protected readonly timePicker = timePicker;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), ...timePickerStyles];
}

customElements.define('h5-field-time', H5FieldTime);
