import { css } from 'lit';
import design from './range-slider.json';
import { RangeSliderElement } from '../../../components/values/range-slider/element';
import { rangeSliderFrame } from '../../../components/values/range-slider/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { slider } = design.variants;
/** Corners next to the handles. */
const inner = px(2);

export class H5RangeSlider extends RangeSliderElement {
  static styles = [rangeSliderFrame(d), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="active"] { background: ${color(slider.active)}; border-radius: ${inner}; }
    [part~="track"] { background: ${color(slider.inactive)}; overflow: hidden; }
    [part~="track"][part~="start"] { border-top-right-radius: ${inner}; border-bottom-right-radius: ${inner}; }
    [part~="track"][part~="end"] { border-top-left-radius: ${inner}; border-bottom-left-radius: ${inner}; }
    /* The dots mark both ends of the track. */
    [part~="track"]::after {
      content: ""; position: absolute; top: 50%; width: ${px(d.stop)}; height: ${px(d.stop)}; transform: translateY(-50%); border-radius: 50%; background: ${color(slider.active)};
    }
    [part~="track"][part~="start"]::after { left: ${px(d.gap)}; }
    [part~="track"][part~="end"]::after { right: ${px(d.gap)}; }
    [part~="handle"] { background: ${color(slider.handle)}; }
    [part~="input"][part~="start"]:active ~ [part~="handle"][part~="start"],
    [part~="input"][part~="end"]:active ~ [part~="handle"][part~="end"] { clip-path: inset(0 1px round 1px); }
    [part~="input"][part~="start"]:focus-visible ~ [part~="handle"][part~="start"],
    [part~="input"][part~="end"]:focus-visible ~ [part~="handle"][part~="end"] { clip-path: none; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part~="value"] { background: ${color(slider.value)}; color: ${color(slider.valueText)}; }
    :host([disabled]) { opacity: .38; }
  `];
}

customElements.define('h5-range-slider', H5RangeSlider);
