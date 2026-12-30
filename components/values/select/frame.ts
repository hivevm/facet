import { css } from 'lit';
import { fieldHeadless } from '../../shared/css';
import { optionListHeadless } from '../../shared/pickers/option-list/frame';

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
