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
