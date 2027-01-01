import { css } from 'lit';
import { px } from '../../shared/css';
import { tooltipHeadless } from '../../widgets/tooltip/frame';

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

/**
 * The chip without a design (ARCH-framework-and-designs §5): a frame in the color of the text,
 * 28 px high at least, in the font of the page. Selected shows by a check before the label and a
 * bolder frame, the button that removes it by a cross, since there are no icons without a design.
 * The button that removes it is named by aria-label, so the cross stays out of its name.
 */
export const chipHeadless = [tooltipHeadless, chipFrame({ height: 28, padding: 8, iconPadding: 4, gap: 4, icon: 18, radius: 4, outline: 1, fontSize: 14 }), css`
  /* As high as its text, in the font size of the page. */
  [part="container"] { height: auto; min-height: 28px; border: 1px solid currentColor; }
  [part="container"].selected { border-width: 2px; }
  [part="action"], [part="remove"] { font-size: inherit; }
  svg[part="icon"], [part="remove"] svg { display: none; }
  /* A check drawn by its shape, not as text, which would join the name of the button. */
  .selected [part="action"]::before { content: ""; flex: none; width: 4px; height: 9px; margin: 0 3px 3px; border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); }
  [part="remove"]::before { content: "×"; font-size: 1.25em; line-height: 1; }
  button:focus-visible { outline: 2px solid Highlight; outline-offset: 1px; }
  :host([disabled]) { color: GrayText; }
`];
