import { css } from 'lit';
import { disabledForced, labelSupportHeadless, markHeadless, px } from '../../shared/css';

interface TreeSize {
  labelGap: number; labelSize: number; labelLineHeight: number; radius: number; gap: number; height: number; toggle: number;
  lineHeight: number; supportGap: number; supportSize: number; supportLineHeight: number;
}

/**
 * Lays out the label, the tree that scrolls, its nodes with their toggle and headline, and the
 * support below. The same in every design: a node is at least as high as the design asks, its
 * toggle beside the headline; a disabled node shows no pointer, and the nodes of a disabled tree
 * take none. The width, sizes, type, colors, the padding of the tree, the padding, indent and
 * corner of a node, the hover, the mark of a selected node, the focus and the dimming are the
 * design's; forced colors are the frame's. The indent stays with the padding of the entry, which
 * would reset it.
 */
export const treeFrame = (d: TreeSize) => css`
  :host { display: inline-flex; flex-direction: column; vertical-align: top; }
  [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; cursor: default; }
  [part="label"]:empty { display: none; }
  [part="tree"] { position: relative; flex: 1 1 auto; min-height: 0; overflow-y: auto; border-radius: ${px(d.radius)}; outline: none; }
  [part="item"] { display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-height: ${px(d.height)}; cursor: pointer; }
  [aria-disabled="true"] > [part="item"] { cursor: default; }
  [part="toggle"] { flex: none; display: flex; width: ${px(d.toggle)}; height: ${px(d.toggle)}; }
  [part="toggle"] svg { width: 100%; height: 100%; }
  [part="headline"] { flex: 1; min-width: 0; line-height: ${px(d.lineHeight)}; }
  [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; }
  [part="support"].empty { display: none; }
  :host([disabled]) [part="item"] { pointer-events: none; }
`;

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

/**
 * The tree in forced colors, the same in every design, where the colors of the design are replaced:
 * framed in the color of the text, a selected item ringed in Highlight, the focused one in the
 * color of the text, a focused selected one by a double ring in Highlight, the marks of multiple
 * outlined, toggles and checks in the color of the text; a disabled tree or node in GrayText at
 * full opacity.
 */
export const treeForced = css`
  @media (forced-colors: active) {
    [part="tree"] { border: 1px solid CanvasText; }
    [aria-selected="true"] > [part="item"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part="tree"]:focus-visible [part="item"].active { outline: 2px solid CanvasText; outline-offset: -2px; }
    [part="tree"]:focus-visible [aria-selected="true"] > [part="item"].active { outline: 6px double Highlight; outline-offset: -6px; }
    :host([multiple]) [part="mark"] { outline: 1px solid CanvasText; outline-offset: -1px; }
    [part="toggle"] svg, [part="check"] { fill: CanvasText !important; }
    ${disabledForced('[aria-disabled="true"] > [part="item"]')}
  }
`;
