import { css } from 'lit';
import { fieldHeadless } from '../../shared/css';
import { tooltipHeadless } from '../../others/tooltip/frame';

/**
 * The file field without a design (ARCH-framework-and-designs §5): the frame of every field, the
 * chosen file as a framed chip in the place of the input; dragging a file over it rings the field.
 */
export const fieldFileHeadless = [tooltipHeadless, fieldHeadless, css`
  .control { display: flex; align-items: center; cursor: pointer; }
  [part="chip"] { display: inline-flex; align-items: center; box-sizing: border-box; max-width: 100%; padding: 0 4px; border: 1px solid currentColor; border-radius: 2px; }
  [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="button"]::before { content: "…"; }
  [part="field"].dragging::before { outline: 2px dashed Highlight; outline-offset: 1px; }
`];
