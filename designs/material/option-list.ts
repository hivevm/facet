import { css } from 'lit';
import { px } from '../../components/shared/css';
import { color } from './css';
import { menuStyles } from './menu';
import design from './pickers/option-list.json';

const d = design.sizes.default;
const c = design.variants.list;

/**
 * Material look of the option list (shared/pickers/option-list/view.ts) of select and option field.
 * Sizes and colors: its specification. fieldHeight: the height of the field, for the room the list
 * leaves below or above it.
 */
export const optionListStyles = (fieldHeight: number) => [menuStyles({ ...d, menuPadding: d.padding, labelSize: d.groupSize }, c), css`
  /* The height limit leaves enough room either below or above the field. */
  [part="menu"] { min-width: anchor-size(width); max-height: min(${px(d.maxHeight)}, 50dvh - ${px(fieldHeight / 2 + 4)}); }
  /* The text takes the free room and is shortened. */
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [part="option"][aria-selected="true"] { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
  [part="option"].active::after { opacity: .1; }
  @media (forced-colors: active) { [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; } }
`];
