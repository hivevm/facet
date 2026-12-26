import { css } from 'lit';
import { dropdown, px } from '../css';
import { color } from './css';
import design from '../pickers/color-picker/spec/design.json';

const d = design.sizes.default;
const c = design.variants.picker;

/** Material look of the color picker (shared/pickers/color-picker/view.ts) in the panel beside the color field. Sizes and colors: its specification. fieldHeight: the panel takes at most half of the window beside the field. */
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
  .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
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
