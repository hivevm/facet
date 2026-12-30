import { css, unsafeCSS } from 'lit';
import { px } from '../../shared/css';

interface SliderSize {
  height: number; track: number; handle: number; handleWidth: number; gap: number; valueHeight: number; valuePadding: number; valueGap: number; fontSize: number;
}

/**
 * Places track, handle and value at the position --at (0 to 1). The same in every design, only
 * sizes and colors differ.
 */
export const sliderFrame = (d: SliderSize) => css`
  :host { display: inline-block; width: 260px; max-width: 100%; vertical-align: middle; }
  [part="slider"] { --x: calc(var(--at) * (100% - ${px(d.handleWidth)})); position: relative; height: ${px(d.height)}; }
  [part="active"], [part="track"], [part="handle"] { position: absolute; top: 50%; transform: translateY(-50%); }
  [part="active"], [part="track"] { height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; }
  [part="active"] { left: 0; width: max(0px, var(--x) - ${px(d.gap)}); }
  [part="track"] { left: calc(var(--x) + ${px(d.handleWidth + d.gap)}); right: 0; }
  [part="handle"] { left: var(--x); width: ${px(d.handleWidth)}; height: ${px(d.handle)}; border-radius: ${px(d.handleWidth / 2)}; }
  [part="value"] {
    display: none; position: absolute; z-index: 1; left: calc(var(--x) + ${px(d.handleWidth / 2)}); bottom: calc(50% + ${px(d.handle / 2 + d.valueGap)}); transform: translateX(-50%);
    box-sizing: border-box; height: ${px(d.valueHeight)}; padding: 0 ${px(d.valuePadding)}; border-radius: ${px(d.valueHeight / 2)};
    font-size: ${px(d.fontSize)}; line-height: ${px(d.valueHeight)}; font-weight: 500; font-variant-numeric: tabular-nums; white-space: pre; pointer-events: none;
  }
  :is([part="input"]:active, [part="input"]:focus-visible) ~ [part="value"] { display: block; }

  /*
   * Above everything else, invisible. Its handle is as wide as the drawn one, so that both are
   * always in the same place.
   */
  [part="input"] { appearance: none; position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
  ${unsafeCSS(['-webkit-slider-thumb', '-moz-range-thumb'].map((thumb) =>
    `[part="input"]::${thumb} { appearance: none; box-sizing: border-box; width: ${d.handleWidth}px; height: ${d.height}px; border: 0; border-radius: 0; }`).join('\n'))}
  :host([disabled]) [part="input"] { cursor: default; }
  @media (forced-colors: active) {
    [part="active"] { background: Highlight !important; }
    [part="track"] { box-sizing: border-box; border: 1px solid CanvasText; }
    [part="handle"] { background: CanvasText !important; }
    [part="value"] { outline: 1px solid CanvasText; }
    /* Disabled: the system color for it, as the colors of the design are replaced there. */
    :host([disabled]) :is([part="active"], [part="handle"]) { background: GrayText !important; }
    :host([disabled]) [part="track"] { border-color: GrayText; }
  }
`;

/** The sizes without a design: a target of 24 px, thin lines. */
export const headlessSliderSize: SliderSize = { height: 24, track: 4, handle: 20, handleWidth: 4, gap: 4, valueHeight: 24, valuePadding: 8, valueGap: 4, fontSize: 12 };

/**
 * The colors of a slider without a design (ARCH-framework-and-designs §5): the active part and the
 * handle in the color of the text, the rest of the track outlined. For the slider and the range
 * slider.
 */
export const sliderColorsHeadless = css`
  [part~="active"], [part~="handle"] { background: currentColor; }
  [part~="track"] { box-sizing: border-box; border: 1px solid currentColor; }
  [part~="value"] { background: Canvas; color: CanvasText; outline: 1px solid CanvasText; font-family: inherit; }
  [part="input"]:focus-visible ~ [part="handle"],
  [part~="input"][part~="start"]:focus-visible ~ [part~="handle"][part~="start"],
  [part~="input"][part~="end"]:focus-visible ~ [part~="handle"][part~="end"] { outline: 2px solid Highlight; outline-offset: 2px; }
  :host([disabled]) { color: GrayText; }
`;

/** The slider without a design (ARCH-framework-and-designs §5). */
export const sliderHeadless = [sliderFrame(headlessSliderSize), sliderColorsHeadless];
