import design from '../spec/design.carbon.json';
import { FieldDateElement } from '../element';
import { icons } from '../../../shared/carbon/icons';
import { carbonFieldStyles, carbonSideStyles } from '../../../shared/carbon/field';
import { carbonPickerFieldStyles } from '../../../shared/carbon/picker-field';
import { carbonCalendar, carbonCalendarStyles } from '../../../shared/carbon/calendar';

const d = design.sizes.default;

export class H5FieldDate extends FieldDateElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.close;
  protected readonly calendar = carbonCalendar;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonCalendarStyles];
}

customElements.define('h5-field-date', H5FieldDate);
