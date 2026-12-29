import { css } from 'lit';
import design from './slider.json';
import { SliderElement } from '../../../components/values/slider/element';
import { sliderFrame } from '../../../components/values/slider/frame';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

const d = design.sizes.default;
const { slider } = design.variants;

export class H5Slider extends SliderElement {
  static styles = [sliderFrame(d), css`
    :host { width: 220px; font-family: ${font}; }
    [part="active"] { background: ${color(slider.active)}; border-top-right-radius: 0; border-bottom-right-radius: 0; }
    [part="track"] { background: ${color(slider.inactive)}; border-top-left-radius: 0; border-bottom-left-radius: 0; }
    [part="handle"] { background: ${color(slider.handle)}; }
    /* Carbon: the handle grows and takes the accent color. */
    [part="handle"] { transition: scale .1s; }
    [part="input"]:focus-visible ~ [part="handle"] { background: ${color('interactive')}; scale: ${20 / d.handle}; box-shadow: 0 0 0 1px ${color('focus-inset')}; }
    [part="value"] { border-radius: ${px(2)}; background: ${color(slider.value)}; color: ${color(slider.valueText)}; }
    :host([disabled]) :is([part="active"], [part="handle"]) { background: ${color('text-disabled')}; }
    @media (prefers-reduced-motion: reduce) { [part="handle"] { transition: none; } }
  `];
}

customElements.define('h5-slider', H5Slider);
