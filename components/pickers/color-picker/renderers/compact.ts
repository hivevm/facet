import { css, unsafeCSS } from 'lit';
import design from '../spec/design.compact.json';
import { ColorPickerElement } from '../element';
import { px } from '../../../shared/css';
import { color, focusRing } from '../../../shared/compact/css';

const d = design.sizes.default;
const c = design.variants.picker;

/** The browsers name the parts of a slider differently, and one unknown name makes a whole rule invalid. */
const track = css`box-sizing: border-box; height: ${px(d.track)}; border-radius: ${px(d.track / 2)}; background: var(--track);
  box-shadow: inset 0 0 0 1px ${color(c.outline)};`;
const thumb = css`appearance: none; box-sizing: border-box; width: ${px(d.handle)}; height: ${px(d.handle)}; border: 2px solid ${color(c.handleOutline)};
  border-radius: 50%; background: ${color(c.handle)};`;
const parts = [['-webkit-slider-runnable-track', '-webkit-slider-thumb'], ['-moz-range-track', '-moz-range-thumb']].map(([line, handle]) => `
  [part="slider"]::${line} { ${track} }
  [part="slider"]::${handle} { ${thumb} }
  [part="slider"]:focus-visible::${handle} { ${focusRing} }`).join('');

export class H5ColorPicker extends ColorPickerElement {
  static styles = [css`
    :host { display: block; inline-size: ${px(d.width)}; }
    :host([disabled]) { opacity: .45; }
    [part="container"] {
      box-sizing: border-box; padding: ${px(d.padding)}; background: ${color(c.container)}; color: ${color(c.label)};
      font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
    }
    .slider { display: flex; flex-wrap: wrap; justify-content: space-between; }
    .slider + .slider { margin-top: ${px(d.sliderGap)}; }
    [part="slider"] {
      appearance: none; width: 100%; height: ${px(d.sliderHeight)}; margin: 0; background: none; cursor: pointer; outline: none; forced-color-adjust: none;
    }
    [part="slider"]::-webkit-slider-thumb { margin-top: ${px((d.track - d.handle) / 2)}; }
  `, unsafeCSS(parts)];
}

customElements.define('h5-color-picker', H5ColorPicker);
