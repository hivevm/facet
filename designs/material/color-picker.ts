import { css } from 'lit';
import { px } from '../../components/shared/css';
import { colorPickerFrame } from '../../components/shared/pickers/color-picker/frame';
import { color } from './css';
import design from './pickers/color-picker.json';

const d = design.sizes.default;
const c = design.variants.picker;

/**
 * Material look of the color picker (shared/pickers/color-picker/view.ts) in the panel beside the
 * color field. Sizes and colors: its specification. fieldHeight: the panel takes at most half of
 * the window beside the field.
 */
export const colorPickerStyles = (fieldHeight: number) => css`
  ${colorPickerFrame(d, fieldHeight)}
  [part="panel"] {
    background: ${color(c.container)}; color: ${color(c.label)};
    box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15); font-size: ${px(d.labelSize)};
  }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  [part="picker"] { color: ${color(c.label)}; font-size: ${px(d.labelSize)}; }
  [part="picker"].disabled { opacity: .38; }
  [part~="model"] {
    position: relative; height: ${px(d.modelHeight)}; border: 1px solid ${color(c.modelOutline)}; color: ${color(c.model)};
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
  [part="number"] {
    padding: 0 8px; border: 1px solid ${color(c.numberOutline)}; border-radius: 4px; color: ${color(c.number)}; font-size: ${px(d.numberSize)};
  }
  [part="number"]:focus { border-color: ${color(c.numberFocus)}; box-shadow: inset 0 0 0 1px ${color(c.numberFocus)}; }
  [part="preview"] { border-radius: 50%; border: 1px solid ${color(c.previewOutline)}; forced-color-adjust: none; }
  [part="preview"].empty { background: linear-gradient(to top right, transparent calc(50% - 1px), ${color(c.previewOutline)} 50%, transparent calc(50% + 1px)); }
  @media (forced-colors: active) { [part~="model"][part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; } }
  [part="slider"] {
    box-sizing: border-box; height: ${px(d.handle)};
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
