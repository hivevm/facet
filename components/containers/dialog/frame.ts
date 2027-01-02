import { css } from 'lit';
import { px } from '../../shared/css';

interface DialogSize {
  padding: number; radius: number; minWidth: number; maxWidth: number; margin: number; headlineSize: number; headlineLineHeight: number;
  headlineGap: number; fontSize: number; lineHeight: number; actionsGap: number; gap: number;
}

/**
 * Place in the window and arrangement of headline, content and actions. The same in every design,
 * only the sizes differ.
 */
export const dialogFrame = (d: DialogSize) => css`
  :host { display: contents; }
  [part="container"] {
    box-sizing: border-box; width: fit-content; min-width: min(${px(d.minWidth)}, 100vw - ${px(2 * d.margin)}); max-width: min(${px(d.maxWidth)}, 100vw - ${px(2 * d.margin)});
    max-height: calc(100dvh - ${px(2 * d.margin)}); padding: ${px(d.padding)}; border: 0; border-radius: ${px(d.radius)}; flex-direction: column;
    font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; text-align: start;
  }
  [part="container"][open] { display: flex; }
  [part="container"]::backdrop { background: rgb(0 0 0 / .32); }
  [part="headline"] { flex: none; margin: 0 0 ${px(d.headlineGap)}; font-size: ${px(d.headlineSize)}; line-height: ${px(d.headlineLineHeight)}; overflow-wrap: anywhere; }
  [part="headline"]:empty { display: none; }
  /*
   * Long content scrolls, headline and actions stay. As wide as the container, so that focus rings
   * are not cut off.
   */
  [part="content"] { flex: 0 1 auto; min-height: 0; margin: 0 ${px(-d.padding)}; padding: 0 ${px(d.padding)}; overflow-y: auto; overscroll-behavior: contain; }
  /*
   * Arranged by a layout: the items give no size, so it takes what the page gives the container or
   * the content. Nothing scrolls, and the area ends where the headline does.
   */
  [part="content"].arranged { flex-grow: 1; margin: 0; padding: 0; }
  ::slotted(p:first-of-type) { margin-top: 0; }
  ::slotted(p:last-of-type) { margin-bottom: 0; }
  [part="actions"] { flex: none; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: ${px(d.gap)}; margin-top: ${px(d.actionsGap)}; }
  [part="actions"][hidden] { display: none; }
  @media (prefers-reduced-motion: no-preference) {
    [part="container"][open] { transition: opacity .15s, translate .15s; }
    @starting-style { [part="container"][open] { opacity: 0; translate: 0 -8px; } }
  }
  @media (forced-colors: active) { [part="container"] { border: 1px solid CanvasText; } }
`;

/**
 * The dialog without a design (ARCH-framework-and-designs §5): framed in the system colors, the
 * headline bold.
 */
export const dialogHeadless = [dialogFrame({
  padding: 16, radius: 0, minWidth: 280, maxWidth: 560, margin: 16, headlineSize: 20, headlineLineHeight: 28,
  headlineGap: 8, fontSize: 16, lineHeight: 24, actionsGap: 16, gap: 8,
}), css`
  [part="container"] { border: 1px solid CanvasText; background: Canvas; color: CanvasText; }
  [part="headline"] { font-weight: bold; }
`];
