import { css } from 'lit';
import { fieldHeadless, px } from '../../shared/css';
import { tooltipHeadless } from '../../others/tooltip/frame';

/**
 * Lays out what the text field adds to the frame of every field. The same in every design: prefix
 * and suffix keep their size and their spaces, on the line of the input; the counter stands beside
 * the support, the affix at the font size and line height the design asks. Their padding, which
 * the padding of the affix in a design may reset, colors and the place of the affix without a value
 * are the design's.
 */
export const fieldTextFrame = (d: { fontSize: number; lineHeight: number }) => css`
  .affix { flex: none; white-space: pre; cursor: text; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; }
  .below { display: flex; }
  [part="support"] { flex: 1; min-width: 0; }
  [part="counter"] { flex: none; }
`;

/** The text field without a design (ARCH-framework-and-designs §5): the frame of every field. */
export const fieldTextHeadless = [tooltipHeadless, fieldHeadless];
