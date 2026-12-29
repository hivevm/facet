import design from './field-date.json';
import type { DesignEntry } from '../../../components/shared/design';
import { icons } from '../icons';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { carbonPickerFieldStyles } from '../picker-field';
import { carbonCalendarIcons, carbonCalendarStyles } from '../calendar';

const d = design.sizes.default;

export const fieldDate: DesignEntry = {
  icons: { open: icons.calendar, clear: icons.close, ...carbonCalendarIcons },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), ...carbonCalendarStyles],
};

