import { fieldHeadless, panelHeadless, pickerButtonHeadless } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';
import { timePickerHeadless } from '../../shared/pickers/time-picker/frame';

/**
 * The time field without a design (ARCH-framework-and-designs §5): a field, the time picker beside
 * it.
 */
export const fieldTimeHeadless = [tooltipHeadless, fieldHeadless, pickerButtonHeadless, panelHeadless, timePickerHeadless];
