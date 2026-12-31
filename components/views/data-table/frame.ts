import { css } from 'lit';
import { disabledForced, markHeadless, px } from '../../shared/css';

interface DataTableSize {
  labelGap: number; labelSize: number; labelLineHeight: number; radius: number; fontSize: number; lineHeight: number; padding: number;
  headerHeight: number; headingSize: number; height: number; gap: number; sortIcon: number; box: number; boxRadius: number; icon: number;
  footerGap: number; footerHeight: number; footerSize: number;
}

/**
 * Lays out label, table, headings, cells, the sort icon, the boxes of multiple and the footer. The
 * same in every design: the headings stick to the top, the sort icon shows when the column is
 * sorted and half on hover or focus, the box of a selected row shows its check. Sizes, colors,
 * lines, type weights, the focus ring and the drawing of the boxes are the design's.
 */
export const dataTableFrame = (d: DataTableSize) => css`
  :host { display: inline-flex; flex-direction: column; max-width: 100%; vertical-align: top; }
  [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
  [part="label"]:empty { display: none; }
  [part="scroll"] { overflow: auto; border-radius: ${px(d.radius)}; }
  [part="table"] { border-collapse: separate; border-spacing: 0; min-width: 100%; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; }
  [part~="heading"], [part~="cell"], [part="empty"] { box-sizing: border-box; padding: 0 ${px(d.padding)}; text-align: start; white-space: nowrap; outline: none; }
  [part~="heading"] { position: sticky; top: 0; z-index: 1; height: ${px(d.headerHeight)}; font-size: ${px(d.headingSize)}; user-select: none; }
  [part~="heading"].sortable { cursor: pointer; }
  [part~="cell"], [part="empty"] { height: ${px(d.height)}; }
  .end { text-align: end; }
  [part="heading-content"] { display: inline-flex; align-items: center; gap: ${px(d.gap)}; vertical-align: middle; }
  .end [part="heading-content"] { flex-direction: row-reverse; }
  [part="sort"] { flex: none; width: ${px(d.sortIcon)}; height: ${px(d.sortIcon)}; opacity: 0; }
  [part="sort"].on { opacity: 1; }
  [part~="heading"]:is(:hover, :focus-visible) [part="sort"]:not(.on) { opacity: .5; }
  [part="row"] { cursor: default; }
  :host(:not([selectable="none"])) [part="row"] { cursor: pointer; }
  [part~="select"] { width: ${px(d.box)}; }
  [part="mark"] {
    display: inline-block; position: relative; box-sizing: border-box; width: ${px(d.box)}; height: ${px(d.box)}; vertical-align: middle;
    border-radius: ${px(d.boxRadius)}; outline: none;
  }
  [part="check"] { position: absolute; width: ${px(d.icon)}; height: ${px(d.icon)}; visibility: hidden; }
  .selected [part="check"], [aria-checked="true"] [part="check"] { visibility: visible; }
  [part="mark"].mixed::after { content: ""; position: absolute; top: calc(50% - 1px); height: 2px; }
  [part="footer"] {
    display: flex; align-items: center; justify-content: flex-end; gap: ${px(d.footerGap)}; box-sizing: border-box; min-height: ${px(d.footerHeight)};
    padding: 0 ${px(d.footerGap)} 0 ${px(d.padding)}; font-size: ${px(d.footerSize)};
  }
  [part="range"] { margin-inline-end: ${px(d.padding)}; }
  :host([disabled]) [part="table"] { pointer-events: none; }
`;

/**
 * The data table without a design (ARCH-framework-and-designs §5): a grid of lines in the color of
 * the text, the headings bold, cells 24 px high at least. The sorted column shows a triangle drawn
 * by its shape, pointing up or down, so that it joins no name; the selected rows are bold, with a
 * drawn check in a box with multiple; the focus rings a cell or a box in Highlight.
 */
export const dataTableHeadless = [markHeadless('.selected', '', '[aria-checked="true"]'), css`
  :host { display: inline-flex; flex-direction: column; max-width: 100%; vertical-align: top; }
  [part="label"] { margin-bottom: 4px; }
  [part="label"]:empty { display: none; }
  [part="scroll"] { overflow: auto; }
  [part="table"] { border-collapse: collapse; min-width: 100%; }
  [part~="heading"], [part~="cell"], [part="empty"] {
    box-sizing: border-box; height: 24px; padding: 2px 8px; border: 1px solid currentColor; text-align: start; white-space: nowrap; outline: none;
  }
  [part~="heading"] { font-weight: bold; user-select: none; }
  [part~="heading"].sortable { cursor: pointer; }
  .end { text-align: end; }
  [part="heading-content"] { display: inline-flex; align-items: center; gap: 4px; vertical-align: middle; }
  .end [part="heading-content"] { flex-direction: row-reverse; }
  [part="sort"] { display: none; }
  [aria-sort="ascending"] [part="heading-content"]::after,
  [aria-sort="descending"] [part="heading-content"]::after {
    content: ""; border-inline: 5px solid transparent; border-bottom: 6px solid currentColor;
  }
  [aria-sort="descending"] [part="heading-content"]::after { border-bottom: 0; border-top: 6px solid currentColor; }
  :host(:not([selectable="none"])) [part="row"] { cursor: pointer; }
  [part="row"].selected > * { font-weight: bold; }
  :is([part~="heading"], [part~="cell"], [part="empty"]):focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
  [part~="select"] { width: 24px; }
  [part~="mark"] { outline: none; }
  [part~="mark"].mixed::after { content: ""; position: absolute; left: 2px; right: 2px; top: calc(50% - 1px); height: 2px; background: currentColor; }
  [part~="mark"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="footer"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; min-height: 32px; }
  :host([disabled]) { color: GrayText; }
  :host([disabled]) [part="table"] { pointer-events: none; }
`];

/**
 * The data table in forced colors, the same in every design, where the colors of the design are
 * replaced: its scroll box framed in the color of the text, the cells of a selected row ringed in
 * Highlight, the focused cell in the color of the text, the marks outlined and checks, sort arrows
 * and the dash of a mixed mark drawn in the color of the text; a disabled table in GrayText at full
 * opacity. Each design puts it after its own focus ring.
 */
export const dataTableForced = css`
  @media (forced-colors: active) {
    [part="scroll"] { border: 1px solid CanvasText; }
    [part="row"].selected > * { outline: 2px solid Highlight; outline-offset: -2px; }
    [part~="heading"]:focus-visible, [part~="cell"]:focus-visible { outline-color: CanvasText; }
    [part="mark"] { outline: 1px solid CanvasText; outline-offset: -1px; }
    [part="check"], [part="sort"] { fill: CanvasText !important; }
    [part="mark"].mixed::after { forced-color-adjust: none; background: currentColor !important; }
    ${disabledForced()}
  }
`;
