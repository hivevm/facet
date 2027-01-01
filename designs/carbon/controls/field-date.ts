import design from './field-date.json';
import type { Entry } from '../../../components/shared/design';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { carbonPickerFieldStyles } from '../picker-field';
import { carbonCalendarIcons, carbonCalendarStyles } from '../calendar';

const d = design.sizes.default;

export const fieldDate: Entry<'field-date'> = {
  icons: { open: icons.calendar, ...iconRoles('clear'), ...carbonCalendarIcons },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonCalendarStyles],
};

