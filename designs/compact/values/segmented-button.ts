import { css } from 'lit';
import design from './segmented-button.json';
import type { DesignEntry } from '../../../components/shared/design';
import { segmentedButtonFrame } from '../../../components/values/segmented-button/frame';
import { tooltipLook } from '../tooltip';
import { px } from '../../../components/shared/css';
import { color, focusRing, font, tint } from '../css';

const d = design.sizes.default;
const { selected, unselected } = design.variants;

export const segmentedButton: DesignEntry = {
  styles: [tooltipLook, segmentedButtonFrame(d), css`
    /* No check mark in front of the selected label. */
    [part="check"] { display: none; }
    [part="group"] { display: inline-flex; box-sizing: border-box; height: ${px(d.height)}; padding: ${px(d.inset)};
      border-radius: ${px(d.radius)}; background: ${color(design.colors.container)}; }
    button {
      height: ${px(d.segment)}; padding: 0 ${px(d.padding)}; border-radius: ${px(d.radius - d.inset)}; color: ${color(unselected.label)};
      font-family: ${font};
    }
    /* An icon alone stands in a square-ish segment. */
    button.icon-only { padding: 0 ${px(d.iconPadding)}; }
    button:hover { background: ${tint('transparent', 6)}; }
    button:active { background: ${tint('transparent', 12)}; }
    button[aria-checked="true"] { background: ${color(selected.container)}; color: ${color(selected.label)}; }
    button:focus-visible { ${focusRing} }
    button:disabled { opacity: .45; }
    button:disabled:not([aria-checked="true"]) { background: transparent; }
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid; outline-offset: -1px; }
      button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `],
};

