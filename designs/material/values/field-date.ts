import design from './field-date.json';
import { FieldDateElement } from '../../../components/values/field-date/element';
import { icons } from '../icons';
import { fieldStyles, sideStyles } from '../field';
import { pickerFieldStyles } from '../picker-field';
import { calendar, calendarModal, calendarStyles } from '../calendar';

const d = design.sizes.default;

export class H5FieldDate extends FieldDateElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.cancel;
  protected readonly calendar = calendar;
  protected readonly narrow = calendarModal;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), ...calendarStyles];
}

customElements.define('h5-field-date', H5FieldDate);
