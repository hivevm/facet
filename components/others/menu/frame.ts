/**
 * Neutral look of the menu items and submenus (CMP-menu-nests-and-hovers): every design, only the
 * sizes differ. Colors are up to the entry of the design; menuHeadless below takes the system
 * colors.
 */
import { css } from 'lit';
import { dropdown, px } from '../../shared/css';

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

/** The menu in forced colors, the same in every design: framed in the color of the text. */
export const menuForced = css`@media (forced-colors: active) { [part~="menu"] { border: 1px solid CanvasText; } }`;

/**
 * The items of a menu in forced colors, the same in every design: the focused one ringed in
 * Highlight, a disabled one in GrayText at full opacity.
 */
export const menuItemForced = css`
  @media (forced-colors: active) {
    [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
    [part="option"][aria-disabled="true"] { color: GrayText !important; opacity: 1 !important; }
    [part="option"][aria-disabled="true"] * { color: GrayText !important; }
  }
`;

/**
 * The menu without a design (ARCH-framework-and-designs §5): below its trigger, framed in the
 * system colors; items of 24 px at least, the focused one ringed in Highlight, the one whose
 * submenu is open dashed; "✓" and "▸" drawn in place of the icons, the heading of a group bold.
 */
export const menuHeadless = [css`
  :host { display: inline-block; vertical-align: middle; }
  [part="trigger"] { display: inline-flex; anchor-name: --field; }
  [part~="menu"] {
    ${dropdown} min-width: 112px; max-height: min(320px, 50dvh - 24px); padding: 4px 0;
    border: 1px solid CanvasText; background: Canvas; color: CanvasText;
  }
  [part="option"], [part="group"] { display: flex; align-items: center; box-sizing: border-box; min-height: 24px; padding: 2px 8px; white-space: nowrap; }
  [part="option"] { cursor: pointer; outline: none; }
  [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
  [part="option"][aria-expanded="true"]:not(:focus-visible) { outline: 1px dashed currentColor; outline-offset: -2px; }
  [part="option"][aria-disabled="true"] { color: GrayText; cursor: default; }
  [part="group"] { font-weight: bold; }
  :is([part="check"], [part="arrow"]) { align-items: center; justify-content: center; }
  :is([part="check"], [part="arrow"]) svg { display: none; }
  [part="option"][aria-checked="true"] [part="check"]::before { content: "✓"; }
  [part="arrow"]::before { content: "▸"; }
`, menuFrame({ itemHeight: 24, iconSize: 24, gap: 8, supportingSize: 12, menuPadding: 4 })];
