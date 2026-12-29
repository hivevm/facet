import design from './field-date.json';
import { FieldDateElement } from '../../../components/values/field-date/element';
import { icons } from '../icons';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactPickerFieldStyles } from '../picker-field';
import { compactCalendar, compactCalendarStyles } from '../calendar';

const d = design.sizes.default;

export class H5FieldDate extends FieldDateElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.close;
  protected readonly calendar = compactCalendar;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), ...compactCalendarStyles];
}

customElements.define('h5-field-date', H5FieldDate);
