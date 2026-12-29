import { css } from 'lit';
import design from './slider.json';
import { SliderElement } from '../../../components/values/slider/element';
import { sliderFrame } from '../../../components/values/slider/frame';
import { px } from '../../../components/shared/css';
import { color, focusRing, font } from '../css';

const d = design.sizes.default;
const { slider } = design.variants;

export class H5Slider extends SliderElement {
  static styles = [sliderFrame(d), css`
    :host { width: 220px; font-family: ${font}; }
    [part="active"] { background: ${color(slider.active)}; border-top-right-radius: 0; border-bottom-right-radius: 0; }
    [part="track"] { background: ${color(slider.inactive)}; border-top-left-radius: 0; border-bottom-left-radius: 0; }
    [part="handle"] { background: ${color(slider.handle)}; }
    [part="input"]:focus-visible ~ [part="handle"] { ${focusRing} }
    [part="value"] { border-radius: ${px(6)}; background: ${color(slider.value)}; color: ${color(slider.valueText)}; }
    :host([disabled]) { opacity: .45; }
  `];
}

customElements.define('h5-slider', H5Slider);
