import { css } from 'lit';
import { px } from '../../shared/css';

interface TooltipSize { padding: number; paddingBlock: number; radius: number; maxWidth: number; fontSize: number; lineHeight: number; gap: number }

/** Place above the element. The same in every design, only sizes and colors differ. */
export const tooltipFrame = (d: TooltipSize) => css`
  :host { display: inline-flex; vertical-align: middle; }
  [part="anchor"] { display: inline-flex; min-width: 0; anchor-name: --anchor; }
  [part="tooltip"] {
    position-anchor: --anchor; position-area: block-start; position-try-fallbacks: flip-block; position-visibility: anchors-visible;
    box-sizing: border-box; inset: auto; width: max-content; max-width: ${px(d.maxWidth)}; margin: ${px(d.gap)} 8px; padding: ${px(d.paddingBlock)} ${px(d.padding)}; border: 0;
    border-radius: ${px(d.radius)}; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; font-weight: 400; text-align: start; white-space: normal; overflow-wrap: anywhere;
  }
  @media (prefers-reduced-motion: no-preference) {
    [part="tooltip"]:popover-open { transition: opacity .1s; }
    @starting-style { [part="tooltip"]:popover-open { opacity: 0; } }
  }
  @media (forced-colors: active) { [part="tooltip"] { border: 1px solid CanvasText; } }
`;
