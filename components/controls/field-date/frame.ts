import { fieldHeadless, panelHeadless, pickerButtonHeadless } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';
import { calendarHeadless } from '../../shared/pickers/calendar/frame';

/**
 * The date field without a design (ARCH-framework-and-designs §5): a field, the calendar beside it.
 */
export const fieldDateHeadless = [tooltipHeadless, fieldHeadless, pickerButtonHeadless, panelHeadless, calendarHeadless];
