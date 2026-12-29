import { css } from 'lit';
import design from './chip.json';
import { ChipElement } from '../../../components/others/chip/element';
import { chipFrame } from '../../../components/others/chip/frame';
import { tooltipLook } from '../tooltip';
import { px } from '../../../components/shared/css';
import { icons } from '../icons';
import { color, focusRing, font, tint } from '../css';

const d = design.sizes.default;
const { colors: c, variants: { outlined } } = design;

export class H5Chip extends ChipElement {
  protected readonly icons = { selected: icons.check, remove: icons.close };
  constructor() { super('outlined'); }

  static styles = [tooltipLook, chipFrame(d), css`
    :host { font-family: ${font}; }
    [part="container"] { color: ${color(c.label)}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color(outlined.outline)}; }
    [part="container"].selected { background: ${color(c.selected)}; color: ${color(c.selectedLabel)}; }
    [part="container"]:not(.selected) [part="icon"], [part="remove"] { color: ${color(c.icon)}; }
    button:not(:disabled):hover { background: ${tint('transparent', 6)}; }
    button:not(:disabled):active { background: ${tint('transparent', 12)}; }
    button:focus-visible { z-index: 1; ${focusRing} }
    [part="remove"]:focus-visible { outline-offset: -2px; }
    :host([disabled]) { opacity: .45; }
  `];
}

customElements.define('h5-chip', H5Chip);
