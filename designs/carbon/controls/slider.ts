import { css } from 'lit';
import design from './slider.json';
import type { Entry } from '../../../components/shared/design';
import { sliderFrame } from '../../../components/controls/slider/frame';
import { px } from '../../../components/shared/css';
import { color, font } from '../css';

const d = design.sizes.default;
const { slider: look } = design.variants;

export const slider: Entry<'slider'> = {
  styles: [sliderFrame(d), css`
    :host { width: 220px; font-family: ${font}; }
    [part="active"] { background: ${color(look.active)}; border-top-right-radius: 0; border-bottom-right-radius: 0; }
    [part="track"] { background: ${color(look.inactive)}; border-top-left-radius: 0; border-bottom-left-radius: 0; }
    [part="handle"] { background: ${color(look.handle)}; }
    /* Carbon: the handle grows and takes the accent color. */
    [part="handle"] { transition: scale .1s; }
    [part="input"]:focus-visible ~ [part="handle"] { background: ${color('interactive')}; scale: ${20 / d.handle}; box-shadow: 0 0 0 1px ${color('focus-inset')}; }
    [part="value"] { border-radius: ${px(2)}; background: ${color(look.value)}; color: ${color(look.valueText)}; }
    :host([disabled]) :is([part="active"], [part="handle"]) { background: ${color('text-disabled')}; }
    @media (prefers-reduced-motion: reduce) { [part="handle"] { transition: none; } }
  `],
};

