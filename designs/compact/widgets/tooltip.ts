import type { Entry } from '../../../components/shared/design';
import { tooltipFrame } from '../../../components/widgets/tooltip/frame';
import { tooltipLook } from '../tooltip';

export const tooltip: Entry<'tooltip'> = {
  styles: [tooltipLook, tooltipFrame],
};
