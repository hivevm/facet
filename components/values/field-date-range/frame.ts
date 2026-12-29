import { css } from 'lit';
import { fieldHeadless, panelHeadless, pickerButtonHeadless } from '../../shared/css';
import { tooltipHeadless } from '../../others/tooltip/frame';
import { calendarHeadless } from '../../shared/pickers/calendar/frame';

/**
 * The date range field without a design (ARCH-framework-and-designs §5): a field with two inputs
 * and a dash between them, the calendar with the range beside it.
 */
export const fieldDateRangeHeadless = [tooltipHeadless, fieldHeadless, pickerButtonHeadless, panelHeadless, calendarHeadless, css`
  .control { display: flex; align-items: center; gap: 4px; }
  .control input { flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent; font: inherit; color: inherit; }
`];
