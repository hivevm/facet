import { css, svg } from 'lit';
import design from './checkbox.json';
import type { DesignEntry } from '../../../components/shared/design';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { toggleStyles } from '../toggle';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;

export const checkbox: DesignEntry = {
  styles: [toggleStyles(d.stateLayer, design.minTouchTarget), css`
    [part="root"] { position: relative; display: flex; padding: ${px(d.padding)}; }
    [part="mark"] { display: none; }
    [part="container"] {
      box-sizing: border-box; width: ${px(d.height)}; height: ${px(d.height)}; border-radius: ${px(d.radius)};
      border: ${px(d.outline)} solid ${color(unselected.outline)}; pointer-events: none;
    }
    [part="icon"] { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: ${color(selected.icon)}; visibility: hidden; }
    .on [part="container"] { border: 0; background: ${color(selected.container)}; }
    .on [part="icon"] { visibility: visible; }
    :host(:focus-visible) [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }

    .error [part="container"] { border-color: ${color(error.outline)}; }
    .error [part="state"] { background: ${color(error.container)}; }
    .error.on [part="container"] { background: ${color(error.container)}; }
    .error.on [part="icon"] { fill: ${color(error.icon)}; }

    :host([disabled]) [part="container"] { border-color: var(--md-sys-color-on-surface); opacity: .38; }
    :host([disabled]) .on [part="container"] { background: var(--md-sys-color-on-surface); }
    :host([disabled]) [part="icon"] { fill: var(--md-sys-color-surface); }
    /*
     * The colors of the design are replaced there: a checked box would vanish. It keeps system
     * colors, GrayText when disabled.
     */
    @media (forced-colors: active) {
      [part="container"] { forced-color-adjust: none; border-color: CanvasText; }
      .on [part="container"] { background: Highlight; }
      .on [part="icon"] { fill: HighlightText; }
      :host([disabled]) [part="container"] { border-color: GrayText; opacity: 1; }
      :host([disabled]) .on [part="container"] { background: GrayText; }
      :host([disabled]) [part="icon"] { fill: Canvas; }
    }
  `],
  // In the box of the design, 18 × 18, within the 24 × 24 of the binding.
  icons: {
    check: svg`<svg viewBox="0 0 18 18"><path d="M7 14 2 9l1.4-1.4L7 11.2l7.6-7.6L16 5z"></path></svg>`,
    indeterminate: svg`<svg viewBox="0 0 18 18"><path d="M4 8h10v2H4z"></path></svg>`,
  },
};

