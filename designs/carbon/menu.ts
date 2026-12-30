import { css } from 'lit';
import { dropdown, px } from '../../components/shared/css';
import { color, tint } from './css';

interface MenuSize {
  radius: number; menuPadding: number; itemHeight: number; itemPadding: number; itemFontSize: number; itemRadius: number; labelSize: number;
}
interface MenuColors { container: string; outline: string; text: string; group: string }

/** Carbon look of an open list, see menu.ts. */
export const carbonMenuStyles = (d: MenuSize, c: MenuColors) => css`
  [part~="menu"] {
    ${dropdown} padding: ${px(d.menuPadding)};
    border-radius: ${px(d.radius)}; background: ${color(c.container)}; color: ${color(c.text)};
    box-shadow: 0 2px 6px rgb(0 0 0 / .3); font-size: ${px(d.itemFontSize)};
  }
  [part="option"], [part="group"] { display: flex; align-items: center; height: ${px(d.itemHeight)}; padding: 0 ${px(d.itemPadding)}; white-space: nowrap; }
  [part="option"] { border-radius: ${px(d.itemRadius)}; cursor: pointer; }
  /*
   * Carbon separates the items with a line, which is not shown at the item under the pointer and
   * the one after it.
   */
  [part="option"] + [part="option"] { box-shadow: inset 0 1px 0 ${color(c.outline)}; }
  [part="option"]:hover, [part="option"]:hover + [part="option"] { box-shadow: none; }
  [part="group"] { font-size: ${px(d.labelSize)}; font-weight: 600; color: ${color(c.group)}; }
  [part="option"]:hover { background: ${tint('transparent', 6)}; }
  [part="option"][aria-disabled="true"] { cursor: default; opacity: .45; background: none; }
  @media (forced-colors: active) { [part~="menu"] { border: 1px solid CanvasText; } }
`;
