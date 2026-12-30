import type { DesignEntry } from '../../../components/shared/design';
import { tooltipFrame } from '../../../components/others/tooltip/frame';
import { tooltipLook } from '../tooltip';

export const tooltip: DesignEntry = {
  styles: [tooltipLook, tooltipFrame],
};
