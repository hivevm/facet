import { css } from 'lit';
import design from './slider.json';
import type { Entry } from '../../../components/shared/design';
import { sliderFrame } from '../../../components/controls/slider/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { slider: look } = design.variants;
/** Corners next to the handle. */
const inner = 2;

export const slider: Entry<'slider'> = {
  styles: [sliderFrame(d), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="active"] { background: ${color(look.active)}; border-top-right-radius: ${px(inner)}; border-bottom-right-radius: ${px(inner)}; }
    [part="track"] { background: ${color(look.inactive)}; border-top-left-radius: ${px(inner)}; border-bottom-left-radius: ${px(inner)}; overflow: hidden; }
    /* The dot marks the end of the track. */
    [part="track"]::after {
      content: ""; position: absolute; top: 50%; right: ${px(d.gap)}; width: ${px(d.stop)}; height: ${px(d.stop)}; transform: translateY(-50%); border-radius: 50%; background: ${color(look.active)};
    }
    [part="handle"] { background: ${color(look.handle)}; }
    [part="input"]:active ~ [part="handle"] { clip-path: inset(0 1px round 1px); }
    [part="input"]:focus-visible ~ [part="handle"] { clip-path: none; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="value"] { background: ${color(look.value)}; color: ${color(look.valueText)}; }
    :host([disabled]) { opacity: .38; }
  `],
};

