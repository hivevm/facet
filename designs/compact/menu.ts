import { css } from 'lit';
import { dropdown, px } from '../../components/shared/css';
import { color, tint } from './css';

interface MenuSize {
  radius: number; menuPadding: number; itemHeight: number; itemPadding: number; itemFontSize: number; itemRadius: number; labelSize: number;
}
interface MenuColors { container: string; outline: string; text: string; group: string }

/** Compact look of an open list, see menu.ts. */
export const compactMenuStyles = (d: MenuSize, c: MenuColors) => css`
  [part~="menu"] {
    ${dropdown} padding: ${px(d.menuPadding)};
    border-radius: ${px(d.radius)}; background: ${color(c.container)}; color: ${color(c.text)};
    box-shadow: inset 0 0 0 1px ${color(c.outline)}, 0 4px 16px rgb(0 0 0 / .16); font-size: ${px(d.itemFontSize)};
  }
  [part="option"], [part="group"] { display: flex; align-items: center; height: ${px(d.itemHeight)}; padding: 0 ${px(d.itemPadding)}; white-space: nowrap; }
  [part="option"] { border-radius: ${px(d.itemRadius)}; cursor: pointer; }
  [part="group"] { font-size: ${px(d.labelSize)}; font-weight: 500; color: ${color(c.group)}; }
  [part="option"]:hover { background: ${tint('transparent', 6)}; }
  [part="option"][aria-disabled="true"] { cursor: default; opacity: .45; background: none; }
  @media (forced-colors: active) { [part~="menu"] { border: 1px solid CanvasText; } }
`;
