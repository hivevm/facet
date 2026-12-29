import { css } from 'lit';
import design from './switch.json';
import type { DesignEntry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { color, focusRing } from '../css';

const d = design.sizes.default;
const { off, on } = design.variants;

export const toggleSwitch: DesignEntry = {
  styles: [css`
    :host { display: inline-flex; flex: none; vertical-align: middle; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    [part="track"] { position: relative; box-sizing: border-box; width: ${px(d.width)}; height: ${px(d.height)};
      border-radius: ${px(d.height / 2)}; background: ${color(off.track)}; transition: background .15s; }
    /* The handle has no state layer: it lies in the track itself. */
    [part="position"] { display: contents; }
    [part="state"] { display: none; }
    [part="target"] { position: absolute; inset: 50% 0 auto; height: ${px(design.minTouchTarget)}; transform: translateY(-50%); }
    [part="handle"] { position: absolute; top: ${px(d.padding)}; left: ${px(d.padding)}; width: ${px(d.handle)}; height: ${px(d.handle)};
      border-radius: 50%; background: ${color(off.handle)}; transition: left .15s; }
    .on[part="track"] { background: ${color(on.track)}; }
    .on [part="handle"] { left: ${px(d.width - d.padding - d.handle)}; background: ${color(on.handle)}; }
    :host(:hover) [part="track"] { filter: brightness(.94); }
    :host(:active) [part="track"] { filter: brightness(.88); }
    :host(:focus-visible) [part="track"] { ${focusRing} }
    :host([disabled]) { cursor: default; opacity: .45; }
    :host([disabled]) [part="track"] { filter: none; }
    @media (forced-colors: active) {
      [part="track"] { outline: 1px solid; }
      [part="handle"] { forced-color-adjust: none; background: ButtonText; }
      .on [part="handle"] { background: Highlight; }
    }
    @media (prefers-reduced-motion: reduce) { [part="track"], [part="handle"] { transition: none; } }
  `],
};

