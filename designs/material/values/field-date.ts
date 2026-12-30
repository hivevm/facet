import design from './field-date.json';
import type { Entry } from '../../../components/shared/design';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { fieldStyles, sideStyles } from '../field';
import { pickerFieldStyles } from '../picker-field';
import { calendarIcons, calendarModal, calendarStyles } from '../calendar';
import { pickerButtons } from '../picker-dialog';

const d = design.sizes.default;

export const fieldDate: Entry<'field-date'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: { open: icons.calendar, ...iconRoles('clear'), ...calendarIcons },
  options: { confirms: true, narrow: calendarModal, buttons: pickerButtons },
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), ...calendarStyles],
};

