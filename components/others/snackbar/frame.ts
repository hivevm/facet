import { css } from 'lit';
import { px } from '../../shared/css';

interface SnackbarSize {
  height: number; padding: number; paddingClose: number; fontSize: number; lineHeight: number; radius: number; gap: number;
  minWidth: number; maxWidth: number; margin: number;
}

/**
 * Live region, place in the window and arrangement of message and buttons. The same in every
 * design, only the sizes differ.
 */
export const snackbarFrame = (d: SnackbarSize) => css`
  :host { display: contents; }
  .live { position: fixed; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  [part="container"] {
    position: fixed; inset: auto 0 ${px(d.margin)}; margin: 0 auto; border: 0; box-sizing: border-box; align-items: center; gap: ${px(d.gap)};
    width: fit-content; min-width: min(${px(d.minWidth)}, 100vw - ${px(2 * d.margin)}); max-width: min(${px(d.maxWidth)}, 100vw - ${px(2 * d.margin)});
    min-height: ${px(d.height)}; padding: 0 ${px(d.padding)}; border-radius: ${px(d.radius)};
    font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
  }
  [part="container"]:popover-open { display: flex; }
  [part="container"].with-action { padding-right: ${px(d.paddingClose)}; }
  [part="message"] { flex: 1; min-width: 0; padding: ${px((d.height - d.lineHeight) / 2)} 0; overflow-wrap: anywhere; }
  .place { display: contents; }
  [part="action"], [part="close"] { flex: none; }
  @media (prefers-reduced-motion: no-preference) {
    [part="container"]:popover-open { transition: opacity .15s, translate .15s; }
    @starting-style { [part="container"]:popover-open { opacity: 0; translate: 0 8px; } }
  }
  @media (forced-colors: active) { [part="container"] { border: 1px solid CanvasText; } }
`;
