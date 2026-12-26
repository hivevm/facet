import { css, unsafeCSS } from 'lit';
import { dropdown, px } from '../css';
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

/** Compact look of the color picker (shared/pickers/color-picker/view.ts) in the panel beside the color field. Sizes and colors: its specification. fieldHeight: the panel takes at most half of the window beside the field. */
export const compactColorPickerStyles = (fieldHeight: number) => [css`
  [part="panel"] {
    ${dropdown} padding: 0;
    width: ${px(d.panelWidth)}; max-height: calc(50dvh - ${px(fieldHeight / 2 + 4)});
    border-radius: ${px(d.panelRadius)}; background: ${color(c.container)}; color: ${color(c.label)};
    box-shadow: inset 0 0 0 1px ${color(c.outline)}, 0 4px 16px rgb(0 0 0 / .16);
    font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
  }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
  [part="picker"].disabled { opacity: .45; }
  .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
  .slider + .slider { margin-top: ${px(d.sliderGap)}; }
  [part="slider"] {
    appearance: none; width: 100%; height: ${px(d.sliderHeight)}; margin: 0; background: none; cursor: pointer; outline: none; forced-color-adjust: none;
  }
  [part="slider"]::-webkit-slider-thumb { margin-top: ${px((d.track - d.handle) / 2)}; }
`, unsafeCSS(parts)];
