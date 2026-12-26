import design from '../spec/design.compact.json';
import { DateFieldElement } from '../element';
import { icons } from '../../../shared/compact/icons';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { compactPickerFieldStyles } from '../../../shared/compact/picker-field';
import { compactCalendar, compactCalendarStyles } from '../../../shared/compact/calendar';

const d = design.sizes.default;

export class H5DateField extends DateFieldElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.close;
  protected readonly calendar = compactCalendar;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), ...compactCalendarStyles];
}

customElements.define('h5-date-field', H5DateField);
