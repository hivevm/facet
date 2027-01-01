import { css } from 'lit';
import { fieldHeadless } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';

/**
 * What the number field adds to the frame of every field, the same in every design: digits of one
 * width.
 */
export const fieldNumberFrame = css`
  .control { font-variant-numeric: tabular-nums; }
`;

/** The number field without a design (ARCH-framework-and-designs §5): the frame of every field. */
export const fieldNumberHeadless = [tooltipHeadless, fieldHeadless];
