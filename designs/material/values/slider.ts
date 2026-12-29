import { css } from 'lit';
import design from './slider.json';
import { SliderElement } from '../../../components/values/slider/element';
import { sliderFrame } from '../../../components/values/slider/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { slider } = design.variants;
/** Corners next to the handle. */
const inner = 2;

export class H5Slider extends SliderElement {
  static styles = [sliderFrame(d), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="active"] { background: ${color(slider.active)}; border-top-right-radius: ${px(inner)}; border-bottom-right-radius: ${px(inner)}; }
    [part="track"] { background: ${color(slider.inactive)}; border-top-left-radius: ${px(inner)}; border-bottom-left-radius: ${px(inner)}; overflow: hidden; }
    /* The dot marks the end of the track. */
    [part="track"]::after {
      content: ""; position: absolute; top: 50%; right: ${px(d.gap)}; width: ${px(d.stop)}; height: ${px(d.stop)}; transform: translateY(-50%); border-radius: 50%; background: ${color(slider.active)};
    }
    [part="handle"] { background: ${color(slider.handle)}; }
    [part="input"]:active ~ [part="handle"] { clip-path: inset(0 1px round 1px); }
    [part="input"]:focus-visible ~ [part="handle"] { clip-path: none; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="value"] { background: ${color(slider.value)}; color: ${color(slider.valueText)}; }
    :host([disabled]) { opacity: .38; }
  `];
}

customElements.define('h5-slider', H5Slider);
