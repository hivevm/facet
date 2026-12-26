import design from '../spec/design.carbon.json';
import { FieldTimeElement } from '../element';
import { icons } from '../../../shared/carbon/icons';
import { carbonFieldStyles, carbonSideStyles } from '../../../shared/carbon/field';
import { carbonPickerFieldStyles } from '../../../shared/carbon/picker-field';
import { carbonTimePicker, carbonTimePickerStyles } from '../../../shared/carbon/time-picker';

const d = design.sizes.default;

export class H5FieldTime extends FieldTimeElement {
  protected readonly icons = { open: icons.clock };
  protected readonly clearIcon = icons.close;
  protected readonly timePicker = carbonTimePicker;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonTimePickerStyles];
}

customElements.define('h5-field-time', H5FieldTime);
