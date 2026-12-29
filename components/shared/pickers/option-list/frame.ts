import { css } from 'lit';
import { dropdown } from '../../css';

/**
 * The list of options of select, option field and chip area without a design
 * (ARCH-framework-and-designs §5), for the options view.ts renders: below its field, framed in the
 * system colors; options of 24 px at least, the active one ringed in Highlight, a chosen one
 * marked by a check drawn after its text, the heading of a group bold.
 */
export const optionListHeadless = css`
  [part="field"] { anchor-name: --field; }
  [part="menu"] {
    ${dropdown} min-width: anchor-size(width); max-height: min(320px, 50dvh - 24px); padding: 4px 0;
    border: 1px solid CanvasText; background: Canvas; color: CanvasText;
  }
  [part="option"], [part="group"] { display: flex; align-items: center; gap: 8px; box-sizing: border-box; min-height: 24px; padding: 2px 8px; }
  [part="option"] { cursor: pointer; }
  [part="group"] { font-weight: bold; }
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="option"]::after {
    content: ""; flex: none; box-sizing: border-box; width: 6px; height: 11px; margin: -3px 3px 0 0;
    border: solid; border-width: 0 2px 2px 0; transform: rotate(45deg); visibility: hidden;
  }
  [part="option"][aria-selected="true"]::after { visibility: visible; }
  [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
  [part="option"][aria-disabled="true"] { color: GrayText; cursor: default; }
`;
