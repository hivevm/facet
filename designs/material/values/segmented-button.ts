import { css } from 'lit';
import design from './segmented-button.json';
import type { DesignEntry } from '../../../components/shared/design';
import { segmentedButtonFrame } from '../../../components/values/segmented-button/frame';
import { tooltipLook } from '../tooltip';
import { px } from '../../../components/shared/css';
import { color } from '../css';
import { iconRoles } from '../icon-roles';

const d = design.sizes.default;
const { selected, unselected } = design.variants;

export const segmentedButton: DesignEntry = {
  styles: [tooltipLook, segmentedButtonFrame(d), css`
    [part="group"] { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
    button {
      position: relative; justify-content: center; height: ${px(d.height)};
      /* As wide as with the check mark, so that nothing moves on selection. */
      padding: 0 ${px(d.padding + (d.icon + d.gap) / 2)};
      box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)}; color: ${color(unselected.label)};
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-weight: 500;
    }
    button + button { margin-left: ${px(-d.outline)}; }
    button:first-child { border-radius: ${px(d.height / 2)} 0 0 ${px(d.height / 2)}; }
    button:last-child { border-radius: 0 ${px(d.height / 2)} ${px(d.height / 2)} 0; }
    button:only-child { border-radius: ${px(d.height / 2)}; }
    button[aria-checked="true"] {
      padding: 0 ${px(d.padding)}; background: ${color(selected.container)}; color: ${color(selected.label)};
      box-shadow: inset 0 0 0 ${px(d.outline)} ${color(selected.outline)};
    }
    /* Touch target */
    button::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); height: ${px(design.minTouchTarget)}; }
    /* State layer */
    button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none; }
    button:hover::after { opacity: .08; }
    button:focus-visible::after, button:active::after { opacity: .1; }
    button:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    button:disabled { opacity: .38; }
    button:disabled::after { display: none; }
    [part="check"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    /* Backgrounds and shadows are not shown there. */
    @media (forced-colors: active) {
      button { outline: ${px(d.outline)} solid ButtonText; outline-offset: ${px(-d.outline)}; }
      button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `],
  icons: iconRoles('check'),
};

