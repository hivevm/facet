/**
 * Neutral look of the menu items and submenus (CMP-menu-nests-and-hovers): every design, only the
 * sizes differ. Colors are up to the renderer.
 */
import { css } from 'lit';
import { px } from '../../shared/css';

interface ItemSize { itemHeight: number; iconSize: number; gap: number; supportingSize: number; menuPadding: number }

export const menuFrame = (d: ItemSize) => css`
  [part="option"] { gap: ${px(d.gap)}; }
  [part="option"].two-line { height: auto; min-height: ${px(d.itemHeight)}; padding-block: 4px; box-sizing: border-box; }
  [part="check"], [part="icon"], [part="arrow"] { display: flex; flex: none; width: ${px(d.iconSize)}; height: ${px(d.iconSize)}; }
  [part="check"] svg, [part="arrow"] svg, [part="icon"] > * { width: 100%; height: 100%; fill: currentColor; }
  [part="text"] { display: flex; flex-direction: column; flex: 1; min-width: 0; }
  [part="label"], [part="supporting"] { overflow: hidden; text-overflow: ellipsis; }
  [part="supporting"] { font-size: ${px(d.supportingSize)}; font-weight: 400; }
  [part="arrow"] { margin-inline-start: auto; }
  [part="arrow"]:dir(rtl) { scale: -1 1; }
  /*
   * Beside its item, with its first item at the height of it, or on the other side, or upward,
   * where the window ends.
   */
  [part~="submenu"] {
    position-area: self-inline-end span-self-block-end; margin: calc(-1 * ${px(d.menuPadding)}) 0;
    position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline;
  }
`;
