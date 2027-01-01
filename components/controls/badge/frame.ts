import { css } from 'lit';
import { px } from '../../shared/css';

export interface BadgeSize { small: number; height: number; padding: number; fontSize: number; overlapX: number; overlapY: number }

/**
 * Shape and place at the upper corner of an icon. The same in every design, only sizes and colors
 * differ.
 */
export const badgeFrame = (d: BadgeSize) => css`
  :host { position: relative; display: inline-flex; vertical-align: middle; }
  ::slotted(svg) { width: 100%; height: 100%; fill: currentColor; }
  [part~="badge"] { flex: none; box-sizing: border-box; pointer-events: none; }
  [part~="small"] { width: ${px(d.small)}; height: ${px(d.small)}; border-radius: 50%; }
  [part~="large"] {
    min-width: ${px(d.height)}; height: ${px(d.height)}; padding: 0 ${px(d.padding)}; border-radius: ${px(d.height / 2)};
    font-size: ${px(d.fontSize)}; line-height: ${px(d.height)}; font-weight: 500; text-align: center; white-space: nowrap;
  }
  .attached { position: absolute; z-index: 1; }
  .attached[part~="small"] { top: 0; right: 0; }
  .attached[part~="large"] { left: calc(100% - ${px(d.overlapX)}); bottom: calc(100% - ${px(d.overlapY)}); }
  @media (forced-colors: active) {
    [part~="small"] { background: CanvasText !important; }
    [part~="large"] { outline: 1px solid CanvasText; }
  }
`;

/**
 * The sizes without a design, those of Material 3, so that a headless badge has the same
 * proportions.
 */
export const headlessSize: BadgeSize = { small: 6, height: 16, padding: 4, fontSize: 11, overlapX: 12, overlapY: 14 };

/**
 * The badge without a design (ARCH-framework-and-designs §5): the frame, in the colors of the text
 * around it, and no font of a design.
 */
export const badgeHeadless = [badgeFrame(headlessSize), css`
  [part~="small"] { background: currentColor; }
  [part~="large"] { background: CanvasText; color: Canvas; font-family: inherit; }
`];
