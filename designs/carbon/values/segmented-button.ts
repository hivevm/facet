import { css } from 'lit';
import design from './segmented-button.json';
import { SegmentedButtonElement } from '../../../components/values/segmented-button/element';
import { tooltipLook } from '../tooltip';
import { px } from '../../../components/shared/css';
import { color, focusRing, font, tint } from '../css';

const d = design.sizes.default;
const { selected, unselected } = design.variants;
const c = design.colors;

/** The content switcher of Carbon: segments in a frame, divided by lines, the selected one dark. */
export class H5SegmentedButton extends SegmentedButtonElement {
  static styles = [tooltipLook, css`
    :host { display: inline-block; vertical-align: middle; }
    [part="group"] { display: inline-flex; box-sizing: border-box; height: ${px(d.height)}; padding: ${px(d.inset)};
      border-radius: ${px(d.radius)}; background: ${color(c.container)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(c.outline)}; }
    button {
      position: relative; display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; height: ${px(d.segment)}; margin: 0; padding: 0 ${px(d.padding)};
      border: 0; border-radius: 0; background: transparent; color: ${color(unselected.label)};
      font-family: ${font}; font-size: ${px(d.fontSize)}; letter-spacing: .16px; white-space: nowrap; cursor: pointer;
    }
    /* An icon alone: Carbon's icon content switcher, a square segment. */
    button.icon-only { justify-content: center; width: ${px(d.segment)}; padding: 0; }
    [part="icon"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    [part="icon"] > * { width: 100%; height: 100%; }
    button:first-child { border-radius: ${px(d.radius)} 0 0 ${px(d.radius)}; }
    button:last-child { border-radius: 0 ${px(d.radius)} ${px(d.radius)} 0; }
    /* The line between two segments, not beside the selected one. */
    button + button::before { content: ""; position: absolute; left: 0; top: 25%; height: 50%; border-left: ${px(d.outline)} solid ${color(c.divider)}; }
    button[aria-checked="true"]::before, button[aria-checked="true"] + button::before { display: none; }
    button:hover { background: ${tint('transparent', 6)}; color: ${color('text-primary')}; }
    button:active { background: ${tint('transparent', 12)}; }
    button[aria-checked="true"] { background: ${color(selected.container)}; color: ${color(selected.label)}; }
    button:focus-visible { z-index: 1; ${focusRing} }
    button:disabled { cursor: default; color: ${color('text-disabled')}; background: transparent; }
    button[aria-checked="true"]:disabled { background: ${color('text-disabled')}; color: ${color('border-strong')}; }
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid; outline-offset: -1px; }
      button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
      /* Disabled: the system color for it, as the colors of the design are replaced there. */
      button:disabled { color: GrayText; }
      button[aria-checked="true"]:disabled { outline-color: GrayText; }
    }
  `];
}

customElements.define('h5-segmented-button', H5SegmentedButton);
