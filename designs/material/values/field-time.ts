import design from './field-time.json';
import type { Entry } from '../../../components/shared/design';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { fieldStyles, sideStyles } from '../field';
import { pickerFieldStyles } from '../picker-field';
import { timePickerIcons, timePickerStyles } from '../time-picker';
import { pickerButtons } from '../picker-dialog';

const d = design.sizes.default;

export const fieldTime: Entry<'field-time'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: { open: icons.clock, ...iconRoles('clear'), ...timePickerIcons },
  options: { modal: true, buttons: pickerButtons },
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), ...timePickerStyles],
};

