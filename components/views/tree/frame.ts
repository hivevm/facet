import { css } from 'lit';
import { labelSupportHeadless, markHeadless } from '../../shared/css';

/**
 * The tree without a design (ARCH-framework-and-designs §5): its nodes framed in the color of the
 * text, 24 px high at least, indented by their level; "▸" and "▾" drawn in place of the icons of
 * a branch; the focus rings the tree outside and the active node inside, a selected node is checked
 * by a drawn mark, in a box with multiple; an error doubles the frame.
 */
export const treeHeadless = [labelSupportHeadless, markHeadless('[aria-selected="true"] > [part="item"]', ':host([multiple])'), css`
  :host { display: inline-flex; flex-direction: column; vertical-align: top; }
  [part="tree"] { overflow-y: auto; padding: 2px 0; border: 1px solid currentColor; outline: none; }
  [part="tree"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="tree"].error { border-style: double; border-width: 3px; }
  [part="item"] {
    display: flex; align-items: center; gap: 4px; box-sizing: border-box; min-height: 24px; padding: 0 8px; padding-inline-start: calc(4px + var(--level) * 24px); cursor: pointer;
  }
  [part="tree"]:focus-visible [part="item"].active { outline: 2px solid Highlight; outline-offset: -2px; }
  [aria-disabled="true"] > [part="item"] { color: GrayText; cursor: default; }
  [part="toggle"] { flex: none; display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; }
  [part="toggle"] svg { display: none; }
  [aria-expanded="false"] > [part="item"] [part="toggle"]::before { content: "▸"; }
  [aria-expanded="true"] > [part="item"] [part="toggle"]::before { content: "▾"; }
  [part="toggle"]:dir(rtl) { scale: -1 1; }
  [part="headline"] { flex: 1; min-width: 0; }
  :host([disabled]) { color: GrayText; }
  :host([disabled]) [part="item"] { pointer-events: none; }
`];
