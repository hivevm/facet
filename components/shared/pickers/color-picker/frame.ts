import { css } from 'lit';
import { dropdown, px } from '../../css';

interface ColorPickerSize {
  panelWidth: number; panelRadius: number; padding: number; modelGap: number; modelSize: number; numberWidth: number; numberHeight: number;
  footerGap: number; preview: number;
}

/**
 * Lays out the color picker in its panel beside the field, the same in every design: the panel at
 * most half the window high beside the field; the models side by side, as wide as each other, in
 * medium weight; each slider with its number on a line; the footer with the preview, the hex value
 * and the actions. The models' and numbers' lines and corners, the sliders' tracks and handles, the
 * type of the panel and the numbers, colors, the focus and the dimming are the design's.
 * fieldHeight: the height of the field.
 */
export const colorPickerFrame = (d: ColorPickerSize, fieldHeight: number) => css`
  [part="panel"] {
    ${dropdown} padding: 0;
    width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(fieldHeight / 2 + 4)}); border-radius: ${px(d.panelRadius)};
  }
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; }
  [part="models"] { display: flex; margin-bottom: ${px(d.modelGap)}; }
  [part~="model"] {
    flex: 1; box-sizing: border-box; margin: 0; padding: 0; background: transparent; font: inherit; font-size: ${px(d.modelSize)}; font-weight: 500;
    cursor: pointer;
  }
  .slider { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
  .number { display: flex; align-items: center; gap: 4px; }
  [part="number"] {
    box-sizing: border-box; width: ${px(d.numberWidth)}; height: ${px(d.numberHeight)}; margin: 0; background: transparent; font: inherit;
    text-align: end; outline: none; -moz-appearance: textfield;
  }
  [part="number"]::-webkit-inner-spin-button { margin: 0; }
  [part="footer"] { display: flex; align-items: center; gap: ${px(d.footerGap)}; margin-top: ${px(d.footerGap)}; }
  [part="preview"] { flex: none; box-sizing: border-box; width: ${px(d.preview)}; height: ${px(d.preview)}; }
  [part="hex"] { font-variant-numeric: tabular-nums; }
  [part="actions"] { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  [part="slider"] { appearance: none; width: 100%; margin: 0; cursor: pointer; outline: none; }
`;

/**
 * The color picker without a design (ARCH-framework-and-designs §5): the models as native buttons,
 * the current one bold and underlined; native sliders and numbers; the color framed, struck through
 * while there is none.
 */
export const colorPickerHeadless = css`
  [part="picker"] { display: flex; flex-direction: column; gap: 4px; width: 280px; }
  [part="picker"].disabled { color: GrayText; }
  [part="models"] { display: flex; }
  [part~="model"] { flex: 1; min-height: 24px; margin: 0; font: inherit; }
  [part~="model"][part~="current"] { font-weight: bold; text-decoration: underline; }
  .slider { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
  .number { display: flex; align-items: center; gap: 4px; }
  [part="number"] { box-sizing: border-box; width: 4em; min-height: 24px; font: inherit; }
  [part="slider"] { width: 100%; min-height: 24px; margin: 0; }
  [part="footer"] { display: flex; align-items: center; gap: 8px; }
  [part="preview"] { flex: none; box-sizing: border-box; width: 24px; height: 24px; border: 1px solid currentColor; forced-color-adjust: none; }
  [part="preview"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), currentColor 50%, transparent calc(50% + 1px)); }
  [part="footer"] [part="actions"] { margin: 0 0 0 auto; }
`;

/**
 * The color picker in forced colors, the same in every design: the current model ringed in
 * Highlight, a disabled picker in GrayText at full opacity, its models, numbers, rings, tracks
 * and handles too. A design that rings its tracks draws the ring in --track-ring.
 */
export const colorPickerForced = css`
  @media (forced-colors: active) {
    [part~="model"][part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    /* The ring of a track in the color of the text: the slider keeps its own colors. */
    [part="slider"] { --track-ring: CanvasText; }
    /* A disabled picker in GrayText at full opacity, not dimmed further by the design. */
    [part="picker"].disabled { color: GrayText !important; opacity: 1 !important; }
    /* Its buttons keep their own colors, Cancel being enabled. */
    [part="picker"].disabled *:not(h5-button) { color: GrayText !important; border-color: GrayText !important; outline-color: GrayText !important; }
    /* Its handles, which each design draws where forced colors do not reach, in GrayText set off
       by Canvas: one rule per engine, as one unknown name makes a whole rule invalid. */
    [part="picker"].disabled [part="slider"]::-webkit-slider-thumb { background: GrayText !important; border-color: Canvas !important; }
    [part="picker"].disabled [part="slider"]::-moz-range-thumb { background: GrayText !important; border-color: Canvas !important; }
    /* Its tracks in GrayText, not in the colors they pick from: each design draws them from the
       --track the slider sets inline, which only an important rule overrides. */
    [part="picker"].disabled [part="slider"] { --track: linear-gradient(GrayText, GrayText) !important; --track-ring: GrayText; }
  }
`;
