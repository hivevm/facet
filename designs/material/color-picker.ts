import { css } from 'lit';
import { dropdown, px } from '../../components/shared/css';
import { color } from './css';
import { pickerActions } from './picker-dialog';
import type { ColorPickerLook } from '../../components/shared/pickers/color-picker/view';
import design from './pickers/color-picker.json';

const d = design.sizes.default;
const c = design.variants.picker;

/**
 * Material look of the color picker (shared/pickers/color-picker/view.ts) in the panel beside the
 * color field. Sizes and colors: its specification. fieldHeight: the panel takes at most half of
 * the window beside the field.
 */
export const colorPickerStyles = (fieldHeight: number) => css`
  [part="panel"] {
    ${dropdown} padding: 0;
    width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(fieldHeight / 2 + 4)});
    border-radius: ${px(d.panelRadius)}; background: ${color(c.container)}; color: ${color(c.label)};
    box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15); font-size: ${px(d.labelSize)};
  }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; }
  [part="picker"].disabled { opacity: .38; }
  [part="models"] { display: flex; margin-bottom: ${px(d.modelGap)}; }
  [part~="model"] {
    flex: 1; position: relative; box-sizing: border-box; height: ${px(d.modelHeight)}; margin: 0; padding: 0; border: 1px solid ${color(c.modelOutline)};
    background: transparent; color: ${color(c.model)}; font: inherit; font-size: ${px(d.modelSize)}; font-weight: 500; cursor: pointer;
  }
  [part~="model"] + [part~="model"] { margin-left: -1px; }
  [part~="model"]:first-child { border-radius: ${px(d.modelHeight / 2)} 0 0 ${px(d.modelHeight / 2)}; }
  [part~="model"]:last-child { border-radius: 0 ${px(d.modelHeight / 2)} ${px(d.modelHeight / 2)} 0; }
  [part~="model"][part~="current"] { background: ${color(c.modelCurrent)}; color: ${color(c.modelCurrentText)}; }
  /* State layer */
  [part~="model"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
  [part~="model"]:not(:disabled):hover::after { opacity: .08; }
  [part~="model"]:not(:disabled):active::after { opacity: .1; }
  [part~="model"]:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 1px; }
  .slider { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
  .number { display: flex; align-items: center; gap: 4px; }
  [part="number"] {
    box-sizing: border-box; width: ${px(d.numberWidth)}; height: ${px(d.numberHeight)}; margin: 0; padding: 0 8px; border: 1px solid ${color(c.numberOutline)};
    border-radius: 4px; background: transparent; color: ${color(c.number)}; font: inherit; font-size: ${px(d.numberSize)}; text-align: end; outline: none; -moz-appearance: textfield;
  }
  [part="number"]::-webkit-inner-spin-button { margin: 0; }
  [part="number"]:focus { border-color: ${color(c.numberFocus)}; box-shadow: inset 0 0 0 1px ${color(c.numberFocus)}; }
  [part="footer"] { display: flex; align-items: center; gap: ${px(d.footerGap)}; margin-top: ${px(d.footerGap)}; }
  [part="preview"] { flex: none; box-sizing: border-box; width: ${px(d.preview)}; height: ${px(d.preview)}; border-radius: 50%; border: 1px solid ${color(c.previewOutline)}; forced-color-adjust: none; }
  [part="preview"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(c.previewOutline)} 50%, transparent calc(50% + 1px)); }
  [part="hex"] { font-variant-numeric: tabular-nums; }
  [part="actions"] { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  @media (forced-colors: active) { [part~="model"][part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; } }
  [part="slider"] {
    appearance: none; box-sizing: border-box; width: 100%; height: ${px(d.handle)}; margin: 0; cursor: pointer; outline: none;
    background: var(--track) center / 100% ${px(d.track)} no-repeat; forced-color-adjust: none;
  }
  /* The handle has a gap to the track on both sides. */
  [part="slider"]::-webkit-slider-thumb {
    appearance: none; box-sizing: border-box; width: ${px(d.handleWidth + 2 * d.handleGap)}; height: ${px(d.handle)};
    border: solid ${color(c.container)}; border-width: 0 ${px(d.handleGap)}; background: ${color(c.handle)};
  }
  [part="slider"]::-moz-range-thumb {
    box-sizing: border-box; width: ${px(d.handleWidth + 2 * d.handleGap)}; height: ${px(d.handle)};
    border: solid ${color(c.container)}; border-width: 0 ${px(d.handleGap)}; border-radius: 0; background: ${color(c.handle)};
  }
  [part="slider"]:focus-visible { outline: 3px solid var(--md-sys-color-secondary); border-radius: 4px; }
`;

/** Cancel and OK: the color is a draft until OK. */
export const colorPicker: ColorPickerLook = { actions: pickerActions };
