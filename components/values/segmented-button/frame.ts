import { css } from 'lit';
import { tooltipHeadless } from '../../others/tooltip/frame';

/**
 * The segmented button without a design (ARCH-framework-and-designs §5): a row of native buttons in
 * the colors of the page; the selected segment is outlined and bold, so that it shows without
 * color, and the focus by a ring outside it. Segments of 24 px at least.
 */
export const segmentedButtonHeadless = [tooltipHeadless, css`
  :host { display: inline-block; vertical-align: middle; }
  [part="group"] { display: inline-flex; }
  button { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 24px; padding: 2px 12px; font: inherit; }
  button[aria-checked="true"] { font-weight: bold; outline: 2px solid Highlight; outline-offset: -2px; }
  /* The focus ring stands outside the segment, apart from the outline of the selection. */
  button:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="check"] { display: none; }
  [part="icon"] { display: flex; width: 18px; height: 18px; fill: currentColor; }
  [part="icon"] > * { width: 100%; height: 100%; }
`];
