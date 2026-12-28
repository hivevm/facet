import { css } from 'lit';
import design from '../spec/design.json';
import { ChipElement } from '../element';
import { chipFrame } from '../frame';
import { tooltipLook } from '../../../shared/material/tooltip';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';

const d = design.sizes.default;
const { colors: c, variants: { outlined, elevated } } = design;

export class H5Chip extends ChipElement {
  protected readonly icons = { selected: icons.check, remove: icons.close };
  constructor() { super('outlined'); }

  static styles = [tooltipLook, chipFrame(d), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="container"] { color: ${color(c.label)}; }
    :host([variant="outlined"]) [part="container"]:not(.selected) { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(outlined.outline)}; }
    :host([variant="elevated"]) [part="container"] { background: ${color(elevated.container)}; box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 1px 3px 1px rgb(0 0 0 / .15); }
    [part="container"].selected { background: ${color(c.selected)}; color: ${color(c.selectedLabel)}; }
    [part="container"]:not(.selected) [part="icon"] { color: ${color(c.icon)}; }
    /* Touch target */
    button::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); height: ${px(design.minTouchTarget)}; }
    /* State layer */
    button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none; }
    button:hover::after { opacity: .08; }
    button:focus-visible::after, button:active::after { opacity: .1; }
    button:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
    [part="remove"]:focus-visible { outline-offset: -3px; }
    button:disabled::after { display: none; }
    :host([disabled]) { opacity: .38; }
  `];
}

customElements.define('h5-chip', H5Chip);
