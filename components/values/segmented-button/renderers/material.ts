import { css, html } from 'lit';
import design from '../spec/design.json';
import { SegmentedButtonElement } from '../element';
import { tooltipLook } from '../../../shared/material/tooltip';
import { px } from '../../../shared/css';
import { color } from '../../../shared/material/css';
import { icons } from '../../../shared/material/icons';

const d = design.sizes.default;
const { selected, unselected } = design.variants;

export class H5SegmentedButton extends SegmentedButtonElement {
  protected mark() {
    return html`<svg part="check" viewBox="0 0 24 24" aria-hidden="true">${icons.check}</svg>`;
  }

  static styles = [tooltipLook, css`
    :host { display: inline-block; vertical-align: middle; }
    [part="group"] { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
    button {
      position: relative; display: flex; align-items: center; justify-content: center; gap: ${px(d.gap)};
      box-sizing: border-box; height: ${px(d.height)}; margin: 0; border: 0; background: transparent;
      /* As wide as with the check mark, so that nothing moves on selection. */
      padding: 0 ${px(d.padding + (d.icon + d.gap) / 2)};
      box-shadow: inset 0 0 0 ${px(d.outline)} ${color(unselected.outline)}; color: ${color(unselected.label)};
      font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); font-size: ${px(d.fontSize)}; font-weight: 500;
      white-space: nowrap; cursor: pointer;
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
    button:disabled { cursor: default; opacity: .38; }
    button:disabled::after { display: none; }
    [part="check"], [part="icon"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    [part="icon"] > * { width: 100%; height: 100%; }
    /* Backgrounds and shadows are not shown there. */
    @media (forced-colors: active) {
      button { outline: ${px(d.outline)} solid ButtonText; outline-offset: ${px(-d.outline)}; }
      button[aria-checked="true"]:not(:focus-visible) { outline: 2px solid Highlight; outline-offset: -2px; }
    }
  `];
}

customElements.define('h5-segmented-button', H5SegmentedButton);
