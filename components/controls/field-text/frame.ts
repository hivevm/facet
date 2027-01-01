import { css } from 'lit';
import { fieldHeadless, px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';
import { completionListHeadless, optionListHeadless } from '../../shared/pickers/option-list/frame';

/**
 * Lays out what the text field adds to the frame of every field. The same in every design: prefix
 * and suffix keep their size and their spaces, on the line of the input; the counter stands beside
 * the support, the affix at the font size and line height the design asks. Their padding, which
 * the padding of the affix in a design may reset, colors and the place of the affix without a value
 * are the design's. The field anchors the list of completions
 * (CMP-text-completions-and-suggestion).
 */
export const fieldTextFrame = (d: { fontSize: number; lineHeight: number }) => css`
  [part="field"] { anchor-name: --field; }
  .affix { flex: none; white-space: pre; cursor: text; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; }
  .below { display: flex; }
  [part="support"] { flex: 1; min-width: 0; }
  [part="counter"] { flex: none; }
`;

/**
 * The text field without a design (ARCH-framework-and-designs §5): the frame of every field, the
 * list of completions below it.
 */
export const fieldTextHeadless = [tooltipHeadless, fieldHeadless, optionListHeadless, completionListHeadless];
