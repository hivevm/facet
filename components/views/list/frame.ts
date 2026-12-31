import { css } from 'lit';
import { disabledForced, labelSupportHeadless, markHeadless, px } from '../../shared/css';

interface ListSize {
  labelGap: number; labelSize: number; labelLineHeight: number; radius: number; groupHeight: number; groupSize: number; padding: number;
  gap: number; height: number; twoLineHeight: number; lineHeight: number; supportingSize: number; supportingLineHeight: number;
  supportGap: number; supportSize: number; supportLineHeight: number;
}

/**
 * Lays out the label, the list that scrolls, its groups and its options with their text, headline
 * and supporting line, and the support below. The same in every design: an option is at least as
 * high as the design asks, two lines higher; a disabled option shows no pointer, and the options of
 * a disabled list take none. The width, sizes, type, colors, the padding of list and options, the
 * mark of a selected option, the focus and the dimming are the design's; forced colors are the
 * frame's.
 */
export const listFrame = (d: ListSize) => css`
  :host { display: inline-flex; flex-direction: column; vertical-align: top; }
  [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; cursor: default; }
  [part="label"]:empty { display: none; }
  [part="list"] { flex: 1 1 auto; min-height: 0; overflow-y: auto; border-radius: ${px(d.radius)}; outline: none; }
  [part="group"] { display: flex; align-items: center; height: ${px(d.groupHeight)}; padding: 0 ${px(d.padding)}; font-size: ${px(d.groupSize)}; }
  [part="option"] { display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-height: ${px(d.height)}; cursor: pointer; }
  [part="option"].two-line { min-height: ${px(d.twoLineHeight)}; }
  [part="option"][aria-disabled="true"] { cursor: default; }
  [part="text"] { display: flex; flex-direction: column; flex: 1; min-width: 0; }
  [part="headline"] { line-height: ${px(d.lineHeight)}; }
  [part="supporting"] { font-size: ${px(d.supportingSize)}; line-height: ${px(d.supportingLineHeight)}; }
  [part="support"] { padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; }
  [part="support"].empty { display: none; }
  :host([disabled]) [part="option"] { pointer-events: none; }
`;

/**
 * The list without a design (ARCH-framework-and-designs §5): its options framed in the color of the
 * text, 24 px high at least; the focus rings the list outside and the active option inside, a
 * selected option is checked by a drawn mark, in a box with multiple; an error doubles the frame.
 */
export const listHeadless = [labelSupportHeadless, markHeadless('[aria-selected="true"]', ':host([multiple])'), css`
  :host { display: inline-flex; flex-direction: column; vertical-align: top; }
  [part="list"] { overflow-y: auto; padding: 2px 0; border: 1px solid currentColor; outline: none; }
  [part="list"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="list"].error { border-style: double; border-width: 3px; }
  [part="group"] { padding: 4px 8px 0; font-weight: bold; }
  [part="option"] { display: flex; align-items: center; gap: 8px; box-sizing: border-box; min-height: 24px; padding: 2px 8px; cursor: pointer; }
  [part="list"]:focus-visible [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
  [part="option"][aria-disabled="true"] { color: GrayText; cursor: default; }
  [part="text"] { display: flex; flex-direction: column; flex: 1; min-width: 0; }
  [part="supporting"] { font-size: .875em; }
  :host([disabled]) { color: GrayText; }
  :host([disabled]) [part="option"] { pointer-events: none; }
`];

/**
 * The list in forced colors, the same in every design, where the colors of the design are replaced:
 * framed in the color of the text, a selected option ringed in Highlight, the focused one in the
 * color of the text, a focused selected one by a double ring in Highlight, the marks of multiple
 * outlined and the checks drawn in the color of the text; a disabled list or option in GrayText at
 * full opacity.
 */
export const listForced = css`
  @media (forced-colors: active) {
    [part="list"] { border: 1px solid CanvasText; }
    [part="option"][aria-selected="true"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part="list"]:focus-visible [part="option"].active { outline: 2px solid CanvasText; outline-offset: -2px; }
    [part="list"]:focus-visible [part="option"].active[aria-selected="true"] { outline: 6px double Highlight; outline-offset: -6px; }
    :host([multiple]) [part="mark"] { outline: 1px solid CanvasText; outline-offset: -1px; }
    [part="check"] { fill: CanvasText !important; }
    ${disabledForced('[part="option"][aria-disabled="true"]')}
  }
`;
