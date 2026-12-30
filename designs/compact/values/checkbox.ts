import { css, svg } from 'lit';
import design from './checkbox.json';
import type { DesignEntry } from '../../../components/shared/design';
import { checkboxFrame } from '../../../components/values/checkbox/frame';
import { px } from '../../../components/shared/css';
import { color, focusRing } from '../css';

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
    .error [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(error.outline)}; }
    .error.on [part="container"] { background: ${color(error.container)}; }
    .error [part="icon"] { stroke: ${color(error.icon)}; }
    :host(:hover) [part="container"] { filter: brightness(.94); }
    :host(:active) [part="container"] { filter: brightness(.88); }
    :host(:focus-visible) [part="container"] { ${focusRing} }
    :host([disabled]) { opacity: .45; }
    :host([disabled]) [part="container"] { filter: none; }
    @media (forced-colors: active) {
      [part="container"] { border: 1px solid; }
      [part="icon"] { inset: -1px; stroke: CanvasText; }
    }
  `],
  // In the box of the design, 16 × 16, within the 24 × 24 of the binding.
  icons: {
    check: svg`<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5"></path></svg>`,
    indeterminate: svg`<svg viewBox="0 0 16 16"><path d="M4 8h8"></path></svg>`,
  },
};

