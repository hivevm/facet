import { css } from 'lit';
import { dropdown, px } from '../../css';

/**
 * Lays out the list of options below its field, the same in every design: at least as wide as the
 * field, at most as high as the design asks and as leaves room either below or above the field;
 * the text of an option takes the free room and is cut with an ellipsis, so that a check mark
 * drawn after it is never covered. fieldHeight: the height of the field.
 */
export const optionListFrame = (d: { maxHeight: number }, fieldHeight: number) => css`
  [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.maxHeight)}, 50dvh - ${px(fieldHeight / 2 + 4)}); }
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
`;

/**
 * The list of completions of a text field or area without a design
 * (CMP-text-completions-and-suggestion): the option marked is selected for screen readers, but it
 * is no value chosen, so it has no check mark.
 */
export const completionListHeadless = css`
  [part="menu"].completions [part="option"][aria-selected="true"]::after { visibility: hidden; }
`;

/**
 * The list of options in forced colors, the same in every design, as the list draws it: a selected
 * option ringed in Highlight, the active one in the color of the text, both at once by a double
 * ring in Highlight; a disabled option in GrayText at full opacity. The option marked in a list of
 * completions is no value chosen (CMP-text-completions-and-suggestion): ringed as the active one
 * only.
 */
export const optionListForced = css`
  @media (forced-colors: active) {
    [part="option"][aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part="option"].active { outline: 2px solid CanvasText; outline-offset: -2px; }
    [part="option"][aria-disabled="true"] { color: GrayText !important; opacity: 1 !important; }
    [part="option"].active[aria-selected="true"] { outline: 6px double Highlight; outline-offset: -6px; }
    [part="menu"].completions [part="option"].active { outline: 2px solid CanvasText; outline-offset: -2px; }
  }
`;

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
