import { css } from 'lit';
import design from './field-date-range.json';
import type { Entry } from '../../../components/shared/design';
import { fieldDateRangeFrame } from '../../../components/controls/field-date-range/frame';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactPickerFieldStyles } from '../picker-field';
import { compactDateRangeStyles } from '../date-range';
import { compactCalendarIcons } from '../calendar';

const d = design.sizes.default;

export const fieldDateRange: Entry<'field-date-range'> = {
  icons: { open: icons.calendar, ...iconRoles('clear'), ...compactCalendarIcons },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), fieldDateRangeFrame(d), css`
    :host { width: 260px; }
    .control { align-items: center; }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { color: ${color(design.colors.supporting)}; }
  `, ...compactDateRangeStyles],
};

