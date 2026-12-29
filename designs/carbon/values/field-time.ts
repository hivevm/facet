import design from './field-time.json';
import { FieldTimeElement } from '../../../components/values/field-time/element';
import { icons } from '../icons';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { carbonPickerFieldStyles } from '../picker-field';
import { carbonTimePicker, carbonTimePickerStyles } from '../time-picker';

const d = design.sizes.default;

export class H5FieldTime extends FieldTimeElement {
  protected readonly icons = { open: icons.clock };
  protected readonly clearIcon = icons.close;
  protected readonly timePicker = carbonTimePicker;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonTimePickerStyles];
}

customElements.define('h5-field-time', H5FieldTime);
