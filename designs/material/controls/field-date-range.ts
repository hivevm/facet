import { css } from 'lit';
import design from './field-date-range.json';
import type { Entry } from '../../../components/shared/design';
import { fieldDateRangeFrame } from '../../../components/controls/field-date-range/frame';
import { icons } from '../icons';
import { iconRoles } from '../icon-roles';
import { color } from '../css';
import { fieldStyles, sideStyles } from '../field';
import { pickerFieldStyles } from '../picker-field';
import { dateRangeStyles } from '../date-range';
import { calendarIcons } from '../calendar';

const d = design.sizes.default;

export const fieldDateRange: Entry<'field-date-range'> = {
  // Filled unless the page says else (DSGN-designs-share-one-interface §3).
  defaults: { variant: 'filled' },
  icons: { open: icons.calendar, ...iconRoles('clear'), ...calendarIcons },
  styles: [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), fieldDateRangeFrame(d), css`
    :host { width: 320px; }
    .control { align-items: baseline; }
    .control input { caret-color: inherit; }
    .control input::placeholder { color: ${color(design.colors.label)}; opacity: 0; }
    .control:focus-within input::placeholder { opacity: 1; }
    [part="separator"] { visibility: hidden; }
    :is(.control:focus-within, .populated) [part="separator"] { visibility: visible; }
    .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  `, ...dateRangeStyles],
};

