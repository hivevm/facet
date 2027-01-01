import { css } from 'lit';
import { px } from '../../shared/css';

export interface TooltipSize { padding: number; paddingBlock: number; radius: number; maxWidth: number; fontSize: number; lineHeight: number; gap: number }

/**
 * The box of the tooltip, above its anchor, also as a part of another component (view.ts,
 * ARCH-views-render-into-host). The same in every design, only sizes and colors differ: see
 * tooltipLook in designs/<design>/tooltip.ts.
 */
export const tooltipBox = (d: TooltipSize) => css`
  [part="tooltip"] {
    position-area: block-start; position-try-fallbacks: flip-block; position-visibility: anchors-visible;
    box-sizing: border-box; inset: auto; width: max-content; max-width: ${px(d.maxWidth)}; margin: ${px(d.gap)} 8px; padding: ${px(d.paddingBlock)} ${px(d.padding)}; border: 0;
    border-radius: ${px(d.radius)}; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; font-weight: 400; text-align: start; white-space: normal; overflow-wrap: anywhere;
    letter-spacing: normal; pointer-events: auto;
  }
  /*
   * The part the tooltip belongs to, while it shows (view.ts). h5-tooltip anchors it to its own
   * part.
   */
  [data-tooltip-anchor] { anchor-name: --tooltip; }
  [part="tooltip"] { position-anchor: --tooltip; }
  @media (prefers-reduced-motion: no-preference) {
    [part="tooltip"]:popover-open { transition: opacity .1s; }
    @starting-style { [part="tooltip"]:popover-open { opacity: 0; } }
  }
  @media (forced-colors: active) { [part="tooltip"] { border: 1px solid CanvasText; } }
`;

/** The element h5-tooltip: around the element it explains, the box above it. */
export const tooltipFrame = css`
  :host { display: inline-flex; vertical-align: middle; }
  [part="anchor"] { display: inline-flex; min-width: 0; anchor-name: --anchor; }
  [part="tooltip"] { position-anchor: --anchor; }
`;

/** The sizes without a design, those of Material 3. */
export const headlessTooltipSize: TooltipSize = { padding: 8, paddingBlock: 4, radius: 4, maxWidth: 200, fontSize: 12, lineHeight: 16, gap: 4 };

/**
 * The tooltip without a design (ARCH-framework-and-designs §5), as a part of another component:
 * the box in the system colors, in the font of the page.
 */
export const tooltipHeadless = [tooltipBox(headlessTooltipSize), css`
  [part="tooltip"] { background: Canvas; color: CanvasText; border: 1px solid CanvasText; font-family: inherit; }
`];

/** The element h5-tooltip without a design: around the element it explains, the box above it. */
export const tooltipElementHeadless = [tooltipHeadless, tooltipFrame];
