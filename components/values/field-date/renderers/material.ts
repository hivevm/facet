import design from '../spec/design.json';
import { FieldDateElement } from '../element';
import { icons } from '../../../shared/material/icons';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { calendar, calendarModal, calendarStyles } from '../../../shared/material/calendar';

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
