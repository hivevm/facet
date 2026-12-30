import { css } from 'lit';
import design from './field-date-range.json';
import type { DesignEntry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { color } from '../css';
import { compactFieldStyles, compactSideStyles } from '../field';
import { compactPickerFieldStyles } from '../picker-field';
import { compactDateRangeStyles } from '../date-range';
import { compactCalendarIcons } from '../calendar';

const d = design.sizes.default;

export const fieldDateRange: DesignEntry = {
  icons: { open: icons.calendar, clear: icons.close, ...compactCalendarIcons },
  styles: [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), css`
    :host { width: 260px; }
    .control { display: flex; align-items: center; }
    .control input {
      flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
      font: inherit; line-height: inherit; color: inherit;
    }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; color: ${color(design.colors.supporting)}; }
  `, ...compactDateRangeStyles],
};

