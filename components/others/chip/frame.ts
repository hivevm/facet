import { css } from 'lit';
import { px } from '../../shared/css';

interface ChipSize { height: number; padding: number; iconPadding: number; gap: number; icon: number; radius: number; outline: number; fontSize: number }

/**
 * Arrangement of icon, label and remove button. The same in every design, only sizes and colors
 * differ.
 */
export const chipFrame = (d: ChipSize) => css`
  :host { display: inline-flex; max-width: 100%; vertical-align: middle; -webkit-tap-highlight-color: transparent; }
  [part="container"] { position: relative; display: flex; box-sizing: border-box; min-width: 0; height: ${px(d.height)}; border-radius: ${px(d.radius)}; }
  button { margin: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  button:disabled { cursor: default; }
  [part="action"] {
    position: relative; display: flex; align-items: center; gap: ${px(d.gap)}; box-sizing: border-box; min-width: 0; padding: 0 ${px(d.padding)}; border-radius: inherit;
    font-size: ${px(d.fontSize)}; font-weight: 500;
  }
  .with-icon [part="action"] { padding-left: ${px(d.iconPadding)}; }
  .removable [part="action"] { padding-right: 0; }
  [part="icon"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
  [part="icon"][hidden] { display: none; }
  ::slotted(svg) { width: 100%; height: 100%; fill: currentColor; }
  [part="label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="remove"] {
    position: relative; flex: none; display: flex; align-items: center; box-sizing: content-box; width: ${px(d.icon)}; padding: 0 ${px(d.iconPadding)} 0 ${px(d.gap)};
    border-radius: inherit; font-size: ${px(d.fontSize)};
  }
  [part="remove"] svg { width: 100%; fill: currentColor; }
  @media (forced-colors: active) {
    [part="container"] { outline: 1px solid ButtonText; outline-offset: -1px; }
    .selected { outline: 2px solid Highlight; outline-offset: -2px; }
  }
`;
