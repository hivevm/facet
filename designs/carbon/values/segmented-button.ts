import { css } from 'lit';
import design from './segmented-button.json';
import type { DesignEntry } from '../../../components/shared/design';
import { segmentedButtonFrame } from '../../../components/values/segmented-button/frame';
import { tooltipLook } from '../tooltip';
import { px } from '../../../components/shared/css';
import { color, focusRing, font, tint } from '../css';

const d = design.sizes.default;
const { selected, unselected } = design.variants;
const c = design.colors;

/** The content switcher of Carbon: segments in a frame, divided by lines, the selected one dark. */
export const segmentedButton: DesignEntry = {
  styles: [tooltipLook, segmentedButtonFrame(d), css`
    /* No check mark in front of the selected label. */
    [part="check"] { display: none; }
    [part="group"] { display: inline-flex; box-sizing: border-box; height: ${px(d.height)}; padding: ${px(d.inset)};
      border-radius: ${px(d.radius)}; background: ${color(c.container)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(c.outline)}; }
    button {
      position: relative; height: ${px(d.segment)}; padding: 0 ${px(d.padding)}; border-radius: 0; color: ${color(unselected.label)};
      font-family: ${font}; letter-spacing: .16px;
    }
    /* An icon alone: Carbon's icon content switcher, a square segment. */
    button.icon-only { justify-content: center; width: ${px(d.segment)}; padding: 0; }
    button:first-child { border-radius: ${px(d.radius)} 0 0 ${px(d.radius)}; }
    button:last-child { border-radius: 0 ${px(d.radius)} ${px(d.radius)} 0; }
    /* The line between two segments, not beside the selected one. */
    button + button::before { content: ""; position: absolute; left: 0; top: 25%; height: 50%; border-left: ${px(d.outline)} solid ${color(c.divider)}; }
    button[aria-checked="true"]::before, button[aria-checked="true"] + button::before { display: none; }
    button:hover { background: ${tint('transparent', 6)}; color: ${color('text-primary')}; }
    button:active { background: ${tint('transparent', 12)}; }
    button[aria-checked="true"] { background: ${color(selected.container)}; color: ${color(selected.label)}; }
    button:focus-visible { z-index: 1; ${focusRing} }
    button:disabled { color: ${color('text-disabled')}; background: transparent; }
    button[aria-checked="true"]:disabled { background: ${color('text-disabled')}; color: ${color('border-strong')}; }
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid; outline-offset: -1px; }
      button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      button:disabled { color: GrayText; }
      button[aria-checked="true"]:disabled { outline-color: GrayText; }
    }
  `],
};

