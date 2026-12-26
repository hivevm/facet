import { css } from 'lit';
import { px } from '../css';
import { color } from './css';

interface ColorPickerSize { panelPadding: number; labelSize: number; track: number; handle: number; handleWidth: number; handleGap: number }
interface ColorPickerColors { container: string; label: string; handle: string }

/** Material look of the color picker (shared/pickers/color-picker-view.ts) in the panel of the color field. The panel draws the container. */
export const colorPickerStyles = (d: ColorPickerSize, c: ColorPickerColors) => css`
  [part="picker"] { box-sizing: border-box; padding: ${px(d.panelPadding)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; }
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
