import { css } from 'lit';
import { px } from '../../shared/css';

interface SwitchSize { width: number; height: number; handle: number }

/**
 * Lays out the switch: its track, round at both ends, and the round handle. The same in every
 * design: the host is a pointer, unless disabled, and draws no outline of its own; the track
 * changes its color with a short transition. The place and motion of the handle, the target, the
 * state layer, the colors, the focus and the dimming are the design's; forced colors are the
 * frame's.
 */
export const switchFrame = (d: SwitchSize) => css`
  :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
  :host([disabled]) { cursor: default; }
  [part="track"] { position: relative; box-sizing: border-box; width: ${px(d.width)}; height: ${px(d.height)}; border-radius: ${px(d.height / 2)}; transition: background .15s; }
  [part="handle"] { width: ${px(d.handle)}; height: ${px(d.handle)}; border-radius: 50%; }
`;

/**
 * The switch without a design (ARCH-framework-and-designs §5): a track in the color of the text
 * around it, whose handle stands at its start when off and at its end, filled, when on, so that the
 * state shows by shape and place (ACC-wcag-in-the-framework §6), and a target of 24 px.
 */
export const switchHeadless = css`
  :host { position: relative; display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; }
  :host([disabled]) { cursor: default; color: GrayText; }
  [part="track"] { position: relative; box-sizing: border-box; width: 40px; height: 24px; border: 2px solid currentColor; border-radius: 12px; }
  [part="target"] { position: absolute; inset: -2px; }
  [part="position"] { display: contents; }
  [part="state"] { display: none; }
  [part="handle"] { position: absolute; top: 2px; left: 2px; box-sizing: border-box; width: 16px; height: 16px; border: 2px solid currentColor; border-radius: 50%; pointer-events: none; }
  .on [part="handle"] { left: 18px; background: currentColor; }
  :host(:focus-visible) [part="track"] { outline: 2px solid Highlight; outline-offset: 2px; }
`;

/**
 * The switch in forced colors, the same in every design, where the colors of the design are
 * replaced and the handle would vanish: track and handle keep system colors, the track framed and
 * the handle in the color of the text; once on, the track filled with Highlight and the handle in
 * HighlightText; ringed in Highlight while it holds the focus, in GrayText once disabled. Each
 * design puts it last, as it overrides the look of every state.
 */
export const switchForced = css`
  @media (forced-colors: active) {
    :host([disabled]) { color: GrayText; opacity: 1 !important; }
    [part="state"] { display: none; }
    [part="track"] {
      forced-color-adjust: none; background: Canvas !important; box-shadow: inset 0 0 0 2px CanvasText !important;
      filter: none !important; opacity: 1 !important;
    }
    [part="handle"] { forced-color-adjust: none; background: CanvasText !important; box-shadow: none !important; }
    .on[part="track"] { background: Highlight !important; box-shadow: none !important; }
    .on [part="handle"] { background: HighlightText !important; }
    :host(:focus-visible) [part="track"] { outline: 2px solid Highlight !important; outline-offset: 2px !important; }
    :host([disabled]) [part="track"] { box-shadow: inset 0 0 0 2px GrayText !important; }
    :host([disabled]) [part="handle"] { background: GrayText !important; }
    :host([disabled]) .on[part="track"] { background: GrayText !important; box-shadow: none !important; }
    :host([disabled]) .on [part="handle"] { background: Canvas !important; }
  }
`;
