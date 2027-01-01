import { css } from 'lit';
import { fieldHeadless, px } from '../../shared/css';
import { optionListHeadless } from '../../shared/pickers/option-list/frame';

/**
 * Lays out the select. The same in every design: the field anchors the list of options and is a
 * pointer; the control shows the chosen labels on one line and selects no text; the icon has the
 * size the design asks and takes no pointer. The place of the icon, the room the control leaves
 * it, type, colors, the focus and the dimming are the design's.
 */
export const selectFrame = (d: { icon: number }) => css`
  [part="field"] { anchor-name: --field; cursor: pointer; }
  .control { display: flex; align-items: center; user-select: none; }
  [part="icon"] { width: ${px(d.icon)}; height: ${px(d.icon)}; pointer-events: none; }
`;

/**
 * The select without a design (ARCH-framework-and-designs §5): a field whose control shows the
 * chosen labels, a glyph in place of the icon after it, the list of options below it.
 */
export const selectHeadless = [fieldHeadless, optionListHeadless, css`
  [part="field"] { cursor: pointer; }
  .control { display: flex; align-items: center; user-select: none; }
  .control span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="field"]::after { content: "▾"; grid-row: 2; grid-column: 5; width: 24px; text-align: center; pointer-events: none; }
`];
