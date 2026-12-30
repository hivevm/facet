import { css } from 'lit';
import { px } from '../../shared/css';

interface TabsSize { height: number; padding: number; fontSize: number; lineHeight: number; divider: number; panelPadding: number }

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
  [part="panel"][hidden] { display: none; }
  @media (forced-colors: active) {
    [part="list"] { border-bottom: ${px(d.divider)} solid CanvasText; }
    [part="indicator"] { background: Highlight !important; }
  }
`;

/**
 * The tabs without a design (ARCH-framework-and-designs §5): a row of tabs of 32 px in the color of
 * the text above a line, the selected one bold and underlined by a bar of 3 px; the focus rings a tab
 * or the panel inside in Highlight, as the row cuts off what extends beyond it.
 */
export const tabsHeadless = [tabsFrame({ height: 32, padding: 12, fontSize: 16, lineHeight: 24, divider: 1, panelPadding: 8 }), css`
  [part="list"] { border-bottom: 1px solid currentColor; }
  button { color: inherit; font-weight: normal; }
  button[aria-selected="true"] { font-weight: bold; }
  [part="indicator"] { left: 0; right: 0; height: 3px; background: currentColor; }
  button:disabled { color: GrayText; }
  :is(button, [part="panel"]):focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
`];
