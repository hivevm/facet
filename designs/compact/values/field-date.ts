import design from './field-date.json';
import type { DesignEntry } from '../../../components/shared/design';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactPickerFieldStyles } from '../picker-field';
import { compactCalendarIcons, compactCalendarStyles } from '../calendar';

const d = design.sizes.default;

export const fieldDate: DesignEntry = {
  icons: { open: icons.calendar, ...iconRoles('clear'), ...compactCalendarIcons },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), ...compactCalendarStyles],
};

