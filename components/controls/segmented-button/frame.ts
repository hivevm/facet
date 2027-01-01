import { css } from 'lit';
import { px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';

interface SegmentedButtonSize { gap: number; fontSize: number; icon: number }

/**
 * Lays out the segments: each a button on one line, its icon and label centred in its height, the
 * icon at the size the design asks, the label at its font size; a disabled segment shows no
 * pointer. The same in every design. The width and height of a segment, its padding, corners and
 * lines, the check mark, the font family and weight, colors, the focus and the dimming are the
 * design's; forced colors are the frame's.
 */
export const segmentedButtonFrame = (d: SegmentedButtonSize) => css`
  :host { display: inline-block; vertical-align: middle; }
  button {
    display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; margin: 0; border: 0; background: transparent;
    font-size: ${px(d.fontSize)}; white-space: nowrap; cursor: pointer;
  }
  [part="icon"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
  [part="icon"] > * { width: 100%; height: 100%; }
  button:disabled { cursor: default; }
`;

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

/**
 * The segmented button in forced colors, the same in every design, where the colors of the design
 * are replaced: each segment outlined on its own in the color of a button's text, a chosen one
 * ringed in Highlight unless it holds the focus, the focused one ringed in Highlight too, a
 * disabled one in GrayText at full opacity. Each design puts it after its own focus ring.
 */
export const segmentedButtonForced = css`
  @media (forced-colors: active) {
    button { outline: 1px solid ButtonText; outline-offset: -1px; }
    button:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
    button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    button:disabled { color: GrayText !important; opacity: 1 !important; }
    button[aria-checked="true"]:disabled { outline-color: GrayText; }
  }
`;
