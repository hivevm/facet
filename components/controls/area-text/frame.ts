import { css } from 'lit';
import { fieldHeadless, px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';
import { completionListHeadless, optionListHeadless } from '../../shared/pickers/option-list/frame';

/**
 * Turns the frame of a text field into one that grows with the text. The padding above and below is
 * up to the design. The field anchors the list of completions
 * (CMP-text-completions-and-suggestion).
 */
export const areaTextFrame = (d: { padding: number; lineHeight: number }) => css`
  [part="field"] { height: auto; cursor: text; anchor-name: --field; }
  .control {
    display: block; height: auto; margin: 0; padding: 0 ${px(d.padding)}; border-radius: 0; resize: none; overflow-y: auto;
    /* Where it is not supported, the attribute rows decides. */
    field-sizing: content; min-height: calc(var(--rows) * ${px(d.lineHeight)}); max-height: calc(max(var(--rows), var(--max-rows)) * ${px(d.lineHeight)});
  }
  .below { display: flex; }
  [part="support"] { flex: 1; min-width: 0; }
`;

/**
 * The text area without a design (ARCH-framework-and-designs §5): the frame of every field, the
 * input as high as its lines, the clear button beside the first one, the list of completions below.
 */
export const areaTextHeadless = [tooltipHeadless, fieldHeadless, optionListHeadless, completionListHeadless, css`
  [part="field"] { align-items: start; cursor: text; }
  .control {
    display: block; resize: none; overflow-y: auto; line-height: 1.25;
    /* Where it is not supported, the attribute rows decides. */
    field-sizing: content; min-height: calc(var(--rows) * 1.25em + 8px); max-height: calc(max(var(--rows), var(--max-rows)) * 1.25em + 8px);
  }
  .trailing { margin-top: 2px; }
`];
