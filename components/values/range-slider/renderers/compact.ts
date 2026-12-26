import { css } from 'lit';
import design from '../spec/design.compact.json';
import { RangeSliderElement } from '../element';
import { rangeSliderFrame } from '../frame';
import { px } from '../../../shared/css';
import { color, focusRing, font } from '../../../shared/compact/css';

const d = design.sizes.default;
const { slider } = design.variants;

export class H5RangeSlider extends RangeSliderElement {
  static styles = [rangeSliderFrame(d), css`
    :host { width: 220px; font-family: ${font}; }
    [part="active"] { background: ${color(slider.active)}; border-radius: 0; }
    [part~="track"] { background: ${color(slider.inactive)}; }
    [part~="track"][part~="start"] { border-top-right-radius: 0; border-bottom-right-radius: 0; }
    [part~="track"][part~="end"] { border-top-left-radius: 0; border-bottom-left-radius: 0; }
    [part~="handle"] { background: ${color(slider.handle)}; }
    [part~="input"][part~="start"]:focus-visible ~ [part~="handle"][part~="start"],
    [part~="input"][part~="end"]:focus-visible ~ [part~="handle"][part~="end"] { ${focusRing} }
    [part~="value"] { border-radius: ${px(6)}; background: ${color(slider.value)}; color: ${color(slider.valueText)}; }
    :host([disabled]) { opacity: .45; }
  `];
}

customElements.define('h5-range-slider', H5RangeSlider);
