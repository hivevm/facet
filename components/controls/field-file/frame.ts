import { css } from 'lit';
import { fieldHeadless, px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';

interface FieldFileSize { chipHeight: number; chipRadius: number; chipIcon: number }

/**
 * Lays out what the file field adds to the frame of every field. The same in every design: the
 * chosen file is a chip in the place of the input, its icon and name on one line, the name cut
 * with an ellipsis; the input area is a pointer. The spaces of the chip, its line, type, colors and
 * the look of a dragged file are the design's.
 */
export const fieldFileFrame = (d: FieldFileSize) => css`
  .control { display: flex; align-items: center; cursor: pointer; }
  [part="chip"] { display: inline-flex; align-items: center; box-sizing: border-box; max-width: 100%; height: ${px(d.chipHeight)}; border-radius: ${px(d.chipRadius)}; }
  [part="file-icon"] { flex: none; width: ${px(d.chipIcon)}; height: ${px(d.chipIcon)}; fill: currentColor; }
  [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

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
