import { css } from 'lit';
import design from './switch.json';
import type { DesignEntry } from '../../../components/shared/design';
import { switchFrame } from '../../../components/values/switch/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { off, on } = design.variants;

export const toggleSwitch: DesignEntry = {
  styles: [switchFrame(d), css`
    [part="track"] { background: ${color(off.track)}; }
    /* The handle has no state layer: it lies in the track itself. */
    [part="position"] { display: contents; }
    [part="state"] { display: none; }
    [part="target"] { position: absolute; inset: 50% 0 auto; height: ${px(design.minTouchTarget)}; transform: translateY(-50%); }
    [part="handle"] { position: absolute; top: ${px(d.padding)}; left: ${px(d.padding)}; background: ${color(off.handle)}; transition: left .15s; }
    .on[part="track"] { background: ${color(on.track)}; }
    .on [part="handle"] { left: ${px(d.width - d.padding - d.handle)}; background: ${color(on.handle)}; }
    :host(:focus-visible) [part="track"] { box-shadow: 0 0 0 1px ${color('focus-inset')}, 0 0 0 3px ${color('focus')}; }
    :host([disabled]) [part="track"] { background: ${color('text-disabled')}; }
    :host([disabled]) [part="handle"] { background: ${color('background')}; }
    @media (forced-colors: active) {
      [part="track"] { outline: 1px solid; }
      [part="handle"] { forced-color-adjust: none; background: ButtonText; }
      .on [part="handle"] { background: Highlight; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      :host([disabled]) { color: GrayText; }
      :host([disabled]) [part="track"] { outline-color: GrayText; }
      :host([disabled]) [part="handle"] { background: GrayText; }
    }
    @media (prefers-reduced-motion: reduce) { [part="track"], [part="handle"] { transition: none; } }
  `],
};

