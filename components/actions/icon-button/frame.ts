import { css } from 'lit';

/**
 * What the icon button is in every design: the element is the button, a square container holds the
 * icon. Sizes, shape and colors are the design's.
 */
export const iconButtonFrame = css`
  :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
  [part="container"] { display: flex; box-sizing: border-box; }
  [part="icon"] { display: flex; }
  ::slotted(*) { width: 100%; height: 100%; fill: currentColor; }
  :host([disabled]) { cursor: default; }
`;

/**
 * The icon button without a design (ARCH-framework-and-designs §5): in the color of the text around
 * it, 40 px with an icon of 24 px, the focus and a toggle that is on in Highlight, disabled in
 * GrayText. The touch target is the container itself.
 */
export const iconButtonHeadless = [iconButtonFrame, css`
  [part="target"] { display: none; }
  [part="container"] { width: 40px; height: 40px; padding: 8px; border-radius: 4px; }
  [part="icon"] { width: 24px; height: 24px; }
  :host(:focus-visible) [part="container"] { outline: 2px solid Highlight; outline-offset: 2px; }
  :host([toggle][pressed]) [part="container"] { background: Highlight; color: HighlightText; }
  :host([disabled]) [part="container"] { color: GrayText; }
`];
