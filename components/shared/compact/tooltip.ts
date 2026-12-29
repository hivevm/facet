/**
 * Look of the tooltip in this design: of h5-tooltip, and of the tooltips that are parts of other
 * components (ARCH-views-render-into-host).
 */
import { css } from 'lit';
import design from '../../others/tooltip/spec/design.compact.json';
import { tooltipBox } from '../../others/tooltip/frame';
import { color, font } from './css';

const { container, text } = design.variants.plain;

export const tooltipLook = [tooltipBox(design.sizes.default), css`
  [part="tooltip"] { background: ${color(container)}; color: ${color(text)}; font-family: ${font}; }
`];
