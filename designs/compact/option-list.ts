import { css } from 'lit';
import { px } from '../../components/shared/css';
import { color } from './css';
import { compactMenuStyles } from './menu';
import design from './pickers/option-list.json';

const d = design.sizes.default;
const c = design.variants.list;

/**
 * Compact look of the option list (shared/pickers/option-list/view.ts) of select, option field and
 * time field. Sizes and colors: its specification. fieldHeight: the height of the field, for the
 * room the list leaves below or above it.
 */
export const compactOptionListStyles = (fieldHeight: number) => [compactMenuStyles({ ...d, menuPadding: d.padding, labelSize: d.groupSize }, c), css`
  /* The height limit leaves enough room either below or above the field. */
  [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.maxHeight)}, 50dvh - ${px(fieldHeight / 2 + 4)}); }
  /*
   * The text takes the free room and is shortened, so that the check mark after it is never
   * covered.
   */
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  /* Check mark of a chosen option. The others keep its place free. */
  [part="option"]::after {
    content: ""; box-sizing: border-box; flex: none; width: 6px; height: 11px; margin: -3px 3px 0 ${px(d.checkGap)}; border: solid; border-width: 0 2px 2px 0;
    transform: rotate(45deg); visibility: hidden;
  }
  [part="option"][aria-selected="true"]::after { visibility: visible; }
  [part="option"].active { background: ${color(c.active)}; }
  @media (forced-colors: active) { [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; } }
`];
