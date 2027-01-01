import { css } from 'lit';
import { px } from '../../shared/css';

interface TabsSize { height: number; padding: number; fontSize: number; lineHeight: number; divider: number; panelPadding: number }

/** A panel arranged by a layout takes the height that the tabs leave of the element. */
const rest = (above: number) => css`[part="panel"].arranged { height: calc(100% - ${px(above)}); }`;

/** Arrangement of tabs and content. The same in every design, only the sizes differ. */
export const tabsFrame = (d: TabsSize) => css`
  :host { display: block; min-width: 0; }
  [part="list"] { display: flex; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; }
  button {
    position: relative; flex: none; display: flex; align-items: center; box-sizing: border-box; height: ${px(d.height)}; margin: 0; padding: 0 ${px(d.padding)};
    border: 0; background: transparent; font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; font-weight: 500; white-space: nowrap; cursor: pointer;
  }
  button:disabled { cursor: default; }
  [part="indicator"] { position: absolute; bottom: 0; }
  [part="panel"] { padding: ${px(d.panelPadding)} 0; }
  /*
   * Arranged by a layout: the items give no size, so a panel takes the rest of the height that the
   * page gives the tabs, or a height of its own from the page.
   */
  [part="panel"].arranged { padding: 0; }
  /* The items lie above the panel, and would hide the focus ring that a design draws inside it. */
  [part="panel"].arranged:focus-visible::after {
    content: ""; position: absolute; inset: 0; z-index: 1; outline: inherit; outline-offset: inherit; pointer-events: none;
  }
  ${rest(d.height)}
  [part="panel"][hidden] { display: none; }
  @media (forced-colors: active) {
    [part="list"] { border-bottom: ${px(d.divider)} solid CanvasText; }
    ${rest(d.height + d.divider)}
    [part="indicator"] { background: Highlight !important; }
  }
`;

/**
 * The tabs without a design (ARCH-framework-and-designs §5): a row of tabs of 32 px in the color of
 * the text above a line, the selected one bold and underlined by a bar of 3 px; the focus rings a
 * tab or the panel inside in Highlight, as the row cuts off what extends beyond it.
 */
export const tabsHeadless = [tabsFrame({ height: 32, padding: 12, fontSize: 16, lineHeight: 24, divider: 1, panelPadding: 8 }), css`
  [part="list"] { border-bottom: 1px solid currentColor; }
  ${rest(33)}
  button { color: inherit; font-weight: normal; }
  button[aria-selected="true"] { font-weight: bold; }
  [part="indicator"] { left: 0; right: 0; height: 3px; background: currentColor; }
  button:disabled { color: GrayText; }
  :is(button, [part="panel"]):focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
`];
