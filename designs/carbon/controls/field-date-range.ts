import { css } from 'lit';
import design from './field-date-range.json';
import type { Entry } from '../../../components/shared/design';
import { fieldDateRangeFrame } from '../../../components/controls/field-date-range/frame';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { carbonFieldStyles, carbonSideStyles } from '../field';
import { carbonPickerFieldStyles } from '../picker-field';
import { carbonDateRangeStyles } from '../date-range';
import { carbonCalendarIcons } from '../calendar';

const d = design.sizes.default;

export const fieldDateRange: Entry<'field-date-range'> = {
  icons: { open: icons.calendar, ...iconRoles('clear'), ...carbonCalendarIcons },
  styles: [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), fieldDateRangeFrame(d), css`
    :host { width: 260px; }
    .control { align-items: center; }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { color: ${color(design.colors.supporting)}; }
  `, ...carbonDateRangeStyles],
};

