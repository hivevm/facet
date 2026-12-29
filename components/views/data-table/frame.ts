import { css } from 'lit';
import { markHeadless } from '../../shared/css';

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
