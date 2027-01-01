import { css } from 'lit';
import { fieldHeadless, panelHeadless, pickerButtonHeadless, px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';
import { calendarHeadless } from '../../shared/pickers/calendar/frame';

/**
 * Lays out what the date range field adds to the frame of every field. The same in every design:
 * the two inputs share the line of the control, as wide as each other, plain in the type of the
 * field, the separator between them. The field's width, the alignment on the line, the placeholders
 * and the separator's look are the design's.
 */
export const fieldDateRangeFrame = (d: { separatorGap: number }) => css`
  .control { display: flex; }
  .control input {
    flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
    font: inherit; line-height: inherit; color: inherit;
  }
  [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; }
`;

/**
 * The date range field without a design (ARCH-framework-and-designs §5): a field with two inputs
 * and a dash between them, the calendar with the range beside it.
 */
export const fieldDateRangeHeadless = [tooltipHeadless, fieldHeadless, pickerButtonHeadless, panelHeadless, calendarHeadless, css`
  .control { display: flex; align-items: center; gap: 4px; }
  .control input { flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent; font: inherit; color: inherit; }
`];
