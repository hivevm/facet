import { css } from 'lit';
import design from '../spec/design.json';
import { ColorPickerElement } from '../element';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';

const d = design.sizes.default;
const c = design.variants.picker;

export class H5ColorPicker extends ColorPickerElement {
  static styles = [css`
    :host { display: block; inline-size: ${px(d.width)}; }
    :host([disabled]) { opacity: .38; }
    [part="container"] { box-sizing: border-box; padding: ${px(d.padding)}; background: ${color(c.container)}; color: ${color(c.label)}; font-size: ${px(d.labelSize)}; }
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
  `];
}

customElements.define('h5-color-picker', H5ColorPicker);
