import { css } from 'lit';
import design from './segmented-button.json';
import { SegmentedButtonElement } from '../../../components/values/segmented-button/element';
import { tooltipLook } from '../tooltip';
import { px } from '../../../components/shared/css';
import { color, focusRing, font, tint } from '../css';

const d = design.sizes.default;
const { selected, unselected } = design.variants;

export class H5SegmentedButton extends SegmentedButtonElement {
  static styles = [tooltipLook, css`
    :host { display: inline-block; vertical-align: middle; }
    [part="group"] { display: inline-flex; box-sizing: border-box; height: ${px(d.height)}; padding: ${px(d.inset)};
      border-radius: ${px(d.radius)}; background: ${color(design.colors.container)}; }
    button {
      display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; height: ${px(d.segment)}; margin: 0; padding: 0 ${px(d.padding)};
      border: 0; border-radius: ${px(d.radius - d.inset)}; background: transparent; color: ${color(unselected.label)};
      font-family: ${font}; font-size: ${px(d.fontSize)}; white-space: nowrap; cursor: pointer;
    }
    /* An icon alone stands in a square-ish segment. */
    button.icon-only { padding: 0 ${px(d.iconPadding)}; }
    [part="icon"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    [part="icon"] > * { width: 100%; height: 100%; }
    button:hover { background: ${tint('transparent', 6)}; }
    button:active { background: ${tint('transparent', 12)}; }
    button[aria-checked="true"] { background: ${color(selected.container)}; color: ${color(selected.label)}; }
    button:focus-visible { ${focusRing} }
    button:disabled { cursor: default; opacity: .45; }
    button:disabled:not([aria-checked="true"]) { background: transparent; }
    @media (forced-colors: active) {
      [part="group"] { outline: 1px solid; outline-offset: -1px; }
      button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-segmented-button', H5SegmentedButton);
