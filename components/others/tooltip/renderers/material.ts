import { css } from 'lit';
import design from '../spec/design.json';
import { TooltipElement } from '../element';
import { tooltipFrame } from '../frame';
import { color } from '../../../shared/material/css';

const { container, text } = design.variants.plain;

export class H5Tooltip extends TooltipElement {
  static styles = [tooltipFrame(design.sizes.default), css`
    [part="tooltip"] { background: ${color(container)}; color: ${color(text)}; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  `];
}

customElements.define('h5-tooltip', H5Tooltip);
