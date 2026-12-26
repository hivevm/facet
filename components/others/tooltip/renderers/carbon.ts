import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { TooltipElement } from '../element';
import { tooltipFrame } from '../frame';
import { color, font } from '../../../shared/carbon/css';

const { container, text } = design.variants.plain;

export class H5Tooltip extends TooltipElement {
  static styles = [tooltipFrame(design.sizes.default), css`
    [part="tooltip"] { background: ${color(container)}; color: ${color(text)}; font-family: ${font}; letter-spacing: .16px; box-shadow: 0 2px 6px rgb(0 0 0 / .2); }
  `];
}

customElements.define('h5-tooltip', H5Tooltip);
