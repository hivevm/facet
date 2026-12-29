import { css } from 'lit';
import design from './range-slider.json';
import { RangeSliderElement } from '../../../components/values/range-slider/element';
import { rangeSliderFrame } from '../../../components/values/range-slider/frame';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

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
    [part~="input"][part~="end"]:focus-visible ~ [part~="handle"][part~="end"] { background: ${color('interactive')}; scale: ${20 / d.handle}; box-shadow: 0 0 0 1px ${color('focus-inset')}; }
    [part~="handle"] { transition: scale .1s; }
    [part~="value"] { border-radius: ${px(2)}; background: ${color(slider.value)}; color: ${color(slider.valueText)}; }
    :host([disabled]) :is([part="active"], [part~="handle"]) { background: ${color('text-disabled')}; }
    @media (prefers-reduced-motion: reduce) { [part~="handle"] { transition: none; } }
  `];
}

customElements.define('h5-range-slider', H5RangeSlider);
