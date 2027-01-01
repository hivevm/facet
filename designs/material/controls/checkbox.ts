import { css, svg } from 'lit';
import design from './checkbox.json';
import type { Entry } from '../../../components/shared/design';
import { checkboxForced, checkboxFrame } from '../../../components/controls/checkbox/frame';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { toggleStyles } from '../toggle';

const d = design.sizes.default;
const { unselected, selected, error } = design.variants;

export const checkbox: Entry<'checkbox'> = {
  styles: [toggleStyles(d.stateLayer, design.minTouchTarget), checkboxFrame(d), css`
    [part="root"] { padding: ${px(d.padding)}; }
    [part="container"] {
      border: ${px(d.outline)} solid ${color(unselected.outline)}; pointer-events: none;
    }
    [part="icon"] { display: block; color: ${color(selected.icon)}; fill: currentColor; }
    .on [part="container"] { border: 0; background: ${color(selected.container)}; }
    :host(:focus-visible) [part="container"] { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }

    .error [part="container"] { border-color: ${color(error.outline)}; }
    .error [part="state"] { background: ${color(error.container)}; }
    .error.on [part="container"] { background: ${color(error.container)}; }
    .error.on [part="icon"] { color: ${color(error.icon)}; }

    :host([disabled]) [part="container"] { border-color: var(--md-sys-color-on-surface); opacity: .38; }
    :host([disabled]) .on [part="container"] { background: var(--md-sys-color-on-surface); }
    :host([disabled]) [part="icon"] { color: var(--md-sys-color-surface); }
    ${checkboxForced}
  `],
  // In the box of the design, 18 × 18, within the 24 × 24 of the binding.
  icons: {
    check: svg`<svg viewBox="0 0 18 18"><path d="M7 14 2 9l1.4-1.4L7 11.2l7.6-7.6L16 5z"></path></svg>`,
    indeterminate: svg`<svg viewBox="0 0 18 18"><path d="M4 8h10v2H4z"></path></svg>`,
  },
};

