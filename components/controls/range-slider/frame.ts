import { css, unsafeCSS } from 'lit';
import { px } from '../../shared/css';
import { headlessSliderSize, sliderColorsHeadless } from '../slider/frame';

interface RangeSliderSize {
  height: number; track: number; handle: number; handleWidth: number; gap: number; valueHeight: number; valuePadding: number; valueGap: number; fontSize: number;
}

/**
 * Places tracks, handles and values at the positions --from and --to (0 to 1). The same in every
 * design, only sizes and colors differ. Parts: track start, active, track end; handle, input and
 * value, each with start or end.
 */
export const rangeSliderFrame = (d: RangeSliderSize) => css`
  :host { display: inline-block; width: 260px; max-width: 100%; vertical-align: middle; }
  [part="slider"] {
    --a: calc(var(--from) * (100% - ${px(d.handleWidth)})); --b: calc(var(--to) * (100% - ${px(d.handleWidth)}));
    position: relative; height: ${px(d.height)}; cursor: pointer;
  }
  [part~="track"], [part="active"], [part~="handle"] { position: absolute; top: 50%; transform: translateY(-50%); }
  [part~="track"], [part="active"] { height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; }
  [part~="track"][part~="start"] { left: 0; width: max(0px, var(--a) - ${px(d.gap)}); }
  [part="active"] { left: calc(var(--a) + ${px(d.handleWidth + d.gap)}); width: max(0px, var(--b) - var(--a) - ${px(d.handleWidth + 2 * d.gap)}); }
  [part~="track"][part~="end"] { left: calc(var(--b) + ${px(d.handleWidth + d.gap)}); right: 0; }
  [part~="handle"] { width: ${px(d.handleWidth)}; height: ${px(d.handle)}; border-radius: ${px(d.handleWidth / 2)}; }
  [part~="handle"][part~="start"] { left: var(--a); }
  [part~="handle"][part~="end"] { left: var(--b); }
  [part~="value"] {
    display: none; position: absolute; z-index: 2; bottom: calc(50% + ${px(d.handle / 2 + d.valueGap)}); transform: translateX(-50%);
    box-sizing: border-box; height: ${px(d.valueHeight)}; padding: 0 ${px(d.valuePadding)}; border-radius: ${px(d.valueHeight / 2)};
    font-size: ${px(d.fontSize)}; line-height: ${px(d.valueHeight)}; font-weight: 500; font-variant-numeric: tabular-nums; white-space: pre; pointer-events: none;
  }
  [part~="value"][part~="start"] { left: calc(var(--a) + ${px(d.handleWidth / 2)}); }
  [part~="value"][part~="end"] { left: calc(var(--b) + ${px(d.handleWidth / 2)}); }
  [part~="input"][part~="start"]:is(:active, :focus-visible) ~ [part~="value"][part~="start"],
  [part~="input"][part~="end"]:is(:active, :focus-visible) ~ [part~="value"][part~="end"] { display: block; }

  /*
   * Above everything else, invisible, one above the other. Only their handles take the pointer, a
   * press beside them goes to the track. Each handle is as wide as the drawn one, so that both are
   * always in the same place.
   */
  [part~="input"] { appearance: none; position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
  [part~="input"].top { z-index: 2; }
  ${unsafeCSS(['-webkit-slider-thumb', '-moz-range-thumb'].map((thumb) =>
    `[part~="input"]::${thumb} { appearance: none; box-sizing: border-box; width: ${d.handleWidth}px; height: ${d.height}px; border: 0; border-radius: 0; pointer-events: auto; cursor: pointer; }`).join('\n'))}
  :host([disabled]) [part="slider"] { cursor: default; pointer-events: none; }
  @media (forced-colors: active) {
    [part="active"] { background: Highlight !important; }
    [part~="track"] { box-sizing: border-box; border: 1px solid CanvasText; }
    [part~="handle"] { background: CanvasText !important; }
    [part~="value"] { outline: 1px solid CanvasText; }
    /* Disabled: the system color for it, as the colors of the design are replaced there. */
    :host([disabled]) :is([part="active"], [part~="handle"]) { background: GrayText !important; }
    :host([disabled]) [part~="track"] { border-color: GrayText; }
  }
`;

/** The range slider without a design (ARCH-framework-and-designs §5). */
export const rangeSliderHeadless = [rangeSliderFrame(headlessSliderSize), sliderColorsHeadless];
