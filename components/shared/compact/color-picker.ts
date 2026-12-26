import { css, unsafeCSS } from 'lit';
import { px } from '../css';
import { color, focusRing } from './css';
import design from '../pickers/color-picker/spec/design.compact.json';

const d = design.sizes.default;
const c = design.variants.picker;

/* The browsers name the parts of a slider differently, and one unknown name makes a whole rule invalid. */
const track = `box-sizing: border-box; height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; background: var(--track);
  box-shadow: inset 0 0 0 1px ${color(c.outline)};`;
const thumb = `appearance: none; box-sizing: border-box; width: ${px(d.handle)}; height: ${px(d.handle)}; border: 2px solid ${color(c.handleOutline)};
  border-radius: 50%; background: ${color(c.handle)};`;
const parts = [['-webkit-slider-runnable-track', '-webkit-slider-thumb'], ['-moz-range-track', '-moz-range-thumb']].map(([line, handle]) => `
  [part="slider"]::${line} { ${track} }
  [part="slider"]::${handle} { ${thumb} }
  [part="slider"]:focus-visible::${handle} { ${focusRing} }`).join('');

/** Compact look of the color picker (shared/pickers/color-picker/view.ts) in the panel of the color field, which draws the container. Sizes and colors: its specification. */
export const compactColorPickerStyles = [css`
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
  [part="picker"].disabled { opacity: .45; }
  .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
  .slider + .slider { margin-top: ${px(d.sliderGap)}; }
  [part="slider"] {
    appearance: none; width: 100%; height: ${px(d.sliderHeight)}; margin: 0; background: none; cursor: pointer; outline: none; forced-color-adjust: none;
  }
  [part="slider"]::-webkit-slider-thumb { margin-top: ${px((d.track - d.handle) / 2)}; }
`, unsafeCSS(parts)];
