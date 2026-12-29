import { css } from 'lit';
import design from './slider.json';
import type { DesignEntry } from '../../../components/shared/design';
import { sliderFrame } from '../../../components/values/slider/frame';
import { px } from '../../../components/shared/css';
import { color, focusRing, font } from '../css';

const d = design.sizes.default;
const { slider: look } = design.variants;

export const slider: DesignEntry = {
  styles: [sliderFrame(d), css`
    :host { width: 220px; font-family: ${font}; }
    [part="active"] { background: ${color(look.active)}; border-top-right-radius: 0; border-bottom-right-radius: 0; }
    [part="track"] { background: ${color(look.inactive)}; border-top-left-radius: 0; border-bottom-left-radius: 0; }
    [part="handle"] { background: ${color(look.handle)}; }
    [part="input"]:focus-visible ~ [part="handle"] { ${focusRing} }
    [part="value"] { border-radius: ${px(6)}; background: ${color(look.value)}; color: ${color(look.valueText)}; }
    :host([disabled]) { opacity: .45; }
  `],
};

