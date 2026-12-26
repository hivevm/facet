import { css, unsafeCSS } from 'lit';
import { px } from '../css';
import { color, focusRing } from './css';

interface ColorPickerSize { panelPadding: number; labelSize: number; labelLineHeight: number; sliderHeight: number; sliderGap: number; track: number; handle: number }
interface ColorPickerColors { outline: string; label: string; handle: string; handleOutline: string }

/** Compact look of the color picker (shared/pickers/color-picker-view.ts) in the panel of the color field. The panel draws the container. */
export const compactColorPickerStyles = (d: ColorPickerSize, c: ColorPickerColors) => {
  // The browsers name the parts of a slider differently, and one unknown name makes a whole rule invalid.
  const track = `box-sizing: border-box; height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; background: var(--track);
    box-shadow: inset 0 0 0 1px ${color(c.outline)};`;
  const thumb = `appearance: none; box-sizing: border-box; width: ${px(d.handle)}; height: ${px(d.handle)}; border: 2px solid ${color(c.handleOutline)};
    border-radius: 50%; background: ${color(c.handle)};`;
  const parts = [['-webkit-slider-runnable-track', '-webkit-slider-thumb'], ['-moz-range-track', '-moz-range-thumb']].map(([line, handle]) => `
    [part="slider"]::${line} { ${track} }
    [part="slider"]::${handle} { ${thumb} }
    [part="slider"]:focus-visible::${handle} { ${focusRing} }`).join('');
  return [css`
    [part="picker"] { box-sizing: border-box; padding: ${px(d.panelPadding)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
    [part="picker"].disabled { opacity: .45; }
    .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
    .slider + .slider { margin-top: ${px(d.sliderGap)}; }
    [part="slider"] {
      appearance: none; width: 100%; height: ${px(d.sliderHeight)}; margin: 0; background: none; cursor: pointer; outline: none; forced-color-adjust: none;
    }
    [part="slider"]::-webkit-slider-thumb { margin-top: ${px((d.track - d.handle) / 2)}; }
  `, unsafeCSS(parts)];
};
