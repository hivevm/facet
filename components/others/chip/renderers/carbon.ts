import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { ChipElement } from '../element';
import { chipFrame } from '../frame';
import { tooltipLook } from '../../../shared/carbon/tooltip';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/carbon/icons';
import { color, focusRing, font, tint } from '../../../shared/carbon/css';

const d = design.sizes.default;
const { colors: c, variants: { outlined, elevated } } = design;

export class H5Chip extends ChipElement {
  protected readonly icons = { selected: icons.check, remove: icons.close };
  constructor() { super('outlined'); }

  static styles = [tooltipLook, chipFrame(d), css`
    :host { font-family: ${font}; }
    :host { letter-spacing: .32px; }
    [part="container"] { color: ${color(c.label)}; }
    :host([variant="outlined"]) [part="container"] { box-shadow: inset 0 0 0 ${px(d.outline)} ${color(outlined.outline)}; }
    :host([variant="elevated"]) [part="container"] { background: ${color(elevated.container)}; }
    [part="action"] { font-weight: 400; }
    [part="container"].selected { background: ${color(c.selected)}; color: ${color(c.selectedLabel)}; }
    [part="container"]:not(.selected) :is([part="icon"], [part="remove"]) { color: ${color(c.icon)}; }
    button:not(:disabled):hover { background: ${tint('transparent', 6)}; }
    button:not(:disabled):active { background: ${tint('transparent', 12)}; }
    button:focus-visible { z-index: 1; ${focusRing} }
    [part="remove"]:focus-visible { outline-offset: -2px; }
    :host([disabled]) [part="container"] { color: ${color('text-disabled')}; box-shadow: inset 0 0 0 ${px(d.outline)} ${color('text-disabled')}; }
    :host([disabled]) [part="container"] :is([part="icon"], [part="remove"]) { color: inherit; }
  `];
}

customElements.define('h5-chip', H5Chip);
