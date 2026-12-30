import { css } from 'lit';

/**
 * What the button is in every design: a box in the line, with the label and the icon in a row, not
 * wrapped. Sizes, colors and the place of the icon are the design's.
 */
export const buttonFrame = css`
  :host { display: inline-block; vertical-align: middle; }
  button { display: inline-flex; align-items: center; box-sizing: border-box; white-space: nowrap; cursor: pointer; }
  [part="icon"] { display: inline-flex; }
  [part="icon"][hidden] { display: none; }
  ::slotted([slot="icon"]) { width: 100%; height: 100%; fill: currentColor; }
  :host([disabled]) button { cursor: default; }
`;

/**
 * The button without a design (ARCH-framework-and-designs §5): the native button of the system, in
 * its colors, at least 24 px high (WCAG 2.5.8). A toggle that is on is outlined in Highlight.
 */
export const buttonHeadless = [buttonFrame, css`
  button { justify-content: center; gap: 8px; min-height: 24px; padding: 4px 12px; font: inherit; }
  [part="icon"] { width: 18px; height: 18px; }
  :host([toggle][pressed]) button { outline: 2px solid Highlight; outline-offset: -2px; }
`];

/**
 * The button in forced colors, the same in every design, where the colors of the design and its
 * fill are replaced: outlined in the color of a button's text, a text button too, as some designs
 * draw a border around it there; ringed in Highlight outside it while it holds the focus, a toggle
 * that is on ringed in Highlight inside it, a disabled button in GrayText. Each design puts it
 * after its own focus ring.
 */
export const buttonForced = css`
  @media (forced-colors: active) {
    button { outline: 1px solid ButtonText; outline-offset: -1px; }
    :host([disabled]) button { color: GrayText !important; outline-color: GrayText; opacity: 1; }
    :host button:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
    :host([toggle][pressed]:not([disabled])) button:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    :host([toggle][pressed][disabled]) button { outline: 2px solid GrayText; outline-offset: -2px; }
  }
`;
