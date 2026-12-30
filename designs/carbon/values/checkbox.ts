import { css, svg } from 'lit';
import design from './checkbox.json';
import type { DesignEntry } from '../../../components/shared/design';
import { checkboxFrame } from '../../../components/values/checkbox/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;

export const checkbox: DesignEntry = {
  styles: [checkboxFrame(d), css`
    [part="state"] { display: none; }
    [part="container"] { position: relative;
      background: ${color(unselected.container)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)}; }
    [part="target"] { position: absolute; top: 50%; left: 50%; width: ${px(design.minTouchTarget)}; height: ${px(design.minTouchTarget)}; transform: translate(-50%, -50%); }
    [part="icon"] { position: absolute; inset: 0; fill: none; stroke: ${color(selected.icon)}; stroke-width: 2; pointer-events: none; }
    .on [part="container"] { background: ${color(selected.container)}; box-shadow: none; }
    .error [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(error.outline)}; outline: 2px solid ${color(error.outline)}; outline-offset: 1px; }
    .error.on [part="container"] { background: ${color(error.container)}; }
    .error [part="icon"] { stroke: ${color(error.icon)}; }
    :host(:focus-visible) [part="container"] { outline: 2px solid ${color('focus')}; outline-offset: 1px; }
    :host([disabled]) [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color('text-disabled')}; outline: none; }
    :host([disabled]) .on [part="container"] { background: ${color('text-disabled')}; }
    @media (forced-colors: active) {
      [part="container"] { border: 1px solid; }
      [part="icon"] { inset: -1px; stroke: CanvasText; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      :host([disabled]) { color: GrayText; }
      :host([disabled]) [part="container"] { border-color: GrayText; }
      :host([disabled]) [part="icon"] { stroke: GrayText; }
    }
  `],
  // In the box of the design, 16 × 16, within the 24 × 24 of the binding.
  icons: {
    check: svg`<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5"></path></svg>`,
    indeterminate: svg`<svg viewBox="0 0 16 16"><path d="M4 8h8"></path></svg>`,
  },
};

