import { css } from 'lit';
import design from '../spec/design.compact.json';
import { TooltipElement } from '../element';
import { tooltipFrame } from '../frame';
import { color, font } from '../../../shared/compact/css';

const { container, text } = design.variants.plain;

export class H5Tooltip extends TooltipElement {
  static styles = [tooltipFrame(design.sizes.default), css`
    [part="tooltip"] { background: ${color(container)}; color: ${color(text)}; font-family: ${font}; }
  `];
}

customElements.define('h5-tooltip', H5Tooltip);
