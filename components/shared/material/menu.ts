import { css } from 'lit';
import { dropdown, px } from '../css';
import { color } from './css';

interface MenuSize { radius: number; menuPadding: number; itemHeight: number; itemPadding: number; itemFontSize: number; labelSize: number }
interface MenuColors { container: string; text: string }

/** Material look of an open list: the menu, and the list of a select. Expects the parts menu, option and group. */
export const menuStyles = (d: MenuSize, c: MenuColors) => css`
  [part="menu"] {
    ${dropdown} padding: ${px(d.menuPadding)} 0;
    border-radius: ${px(d.radius)}; background: ${color(c.container)}; color: ${color(c.text)};
    box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15);
    font-size: ${px(d.itemFontSize)}; font-weight: 500; text-align: left;
  }
  [part="option"], [part="group"] { display: flex; align-items: center; padding: 0 ${px(d.itemPadding)}; white-space: nowrap; }
  /* The label takes the free room and is shortened, so that nothing after it is covered. */
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [part="option"] { position: relative; height: ${px(d.itemHeight)}; cursor: pointer; }
  [part="group"] { height: 32px; font-size: ${px(d.labelSize)}; color: var(--md-sys-color-on-surface-variant); }
  [part="option"][aria-disabled="true"] { cursor: default; opacity: .38; }
  [part="option"]::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; }
  [part="option"]:not([aria-disabled="true"]):hover::after { opacity: .08; }
  @media (forced-colors: active) { [part="menu"] { border: 1px solid CanvasText; } }
`;
