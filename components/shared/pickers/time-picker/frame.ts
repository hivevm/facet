import { css } from 'lit';
import { px } from '../../css';

interface TimePickerSize {
  padding: number; headlineGap: number; headlineSize: number; headlineLineHeight: number; periodGap: number;
  unitWidth: number; unitHeight: number; unitRadius: number; unitSize: number; separator: number; periodWidth: number; periodSize: number;
  dial: number; dialGap: number; numberSize: number; center: number; handle: number; track: number;
  captionGap: number; captionSize: number; actionsGap: number;
}

/**
 * Lays out the headline, hour and minute with the periods beside them, always from left to right,
 * the dial with its numbers, its hand and the handle that shows the numbers it covers, and the
 * inputs with their captions and the note below them. The same in every design, also the note 8 px
 * below the inputs, and caption and note on lines of 16 px. A design places the picker in its panel
 * or dialog, and gives the sizes, type, colors, the line height of a unit, the corners of the
 * periods, the focus ring and the dimming of what is disabled.
 */
export const timePickerFrame = (d: TimePickerSize) => css`
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; }
  [part="headline"] { margin-bottom: ${px(d.headlineGap)}; font-size: ${px(d.headlineSize)}; line-height: ${px(d.headlineLineHeight)}; }
  [part="clock"] { display: flex; gap: ${px(d.periodGap)}; direction: ltr; justify-content: center; }
  .units { display: flex; }
  [part="picker"] [part~="unit"] {
    box-sizing: border-box; width: ${px(d.unitWidth)}; height: ${px(d.unitHeight)}; border-radius: ${px(d.unitRadius)};
    font-size: ${px(d.unitSize)}; text-align: center; font-variant-numeric: tabular-nums;
  }
  [part="separator"] { width: ${px(d.separator)}; font-size: ${px(d.unitSize)}; text-align: center; }
  [part="periods"] { box-sizing: border-box; display: flex; flex-direction: column; width: ${px(d.periodWidth)}; border-radius: ${px(d.unitRadius)}; }
  [part="picker"] [part~="period"] { flex: 1; min-height: 0; font-size: ${px(d.periodSize)}; }
  [part="dial"] {
    position: relative; width: ${px(d.dial)}; height: ${px(d.dial)}; margin: ${px(d.dialGap)} auto 0; border-radius: 50%;
    touch-action: none; user-select: none; cursor: pointer; direction: ltr;
  }
  [part="dial"][aria-disabled="true"] { cursor: default; }
  [part="number"] { position: absolute; translate: -50% -50%; font-size: ${px(d.numberSize)}; pointer-events: none; }
  [part="center"], [part="handle"] { position: absolute; translate: -50% -50%; border-radius: 50%; pointer-events: none; }
  [part="center"] { left: 50%; top: 50%; width: ${px(d.center)}; height: ${px(d.center)}; }
  [part="handle"] { left: var(--x); top: var(--y); width: ${px(d.handle)}; height: ${px(d.handle)}; }
  [part="track"] {
    position: absolute; left: calc(50% - ${px(d.track / 2)}); bottom: 50%; width: ${px(d.track)}; height: var(--length);
    transform-origin: bottom; rotate: var(--angle); pointer-events: none;
  }
  /* The numbers again, in the color for the handle, but only as far as it covers them. */
  [part="covered"] { position: absolute; inset: 0; clip-path: circle(${px(d.handle / 2)} at var(--x) var(--y)); pointer-events: none; }
  .typed { width: ${px(d.unitWidth)}; }
  [part="picker"].input [part~="unit"] { display: block; margin: 0; padding: 0; border: 0; outline: 0; font-family: inherit; }
  [part="caption"] { display: block; margin-top: ${px(d.captionGap)}; font-size: ${px(d.captionSize)}; line-height: 16px; }
  [part="note"] { margin-top: 8px; font-size: ${px(d.captionSize)}; line-height: 16px; }
  [part="note"]:empty { display: none; }
  [part="actions"] { margin-top: ${px(d.actionsGap)}; }
`;

/**
 * The time picker without a design (ARCH-framework-and-designs §5): hour and minute as framed
 * buttons or inputs, the current one bold, underlined and double framed; a dial of 216 px with its
 * hand in Highlight, in GrayText while disabled; an invalid input doubles its border.
 */
export const timePickerHeadless = css`
  [part="picker"] { display: flex; flex-direction: column; gap: 8px; }
  [part="headline"] { font-size: .875em; }
  [part="clock"] { display: flex; align-items: center; gap: 8px; }
  .units { display: flex; align-items: flex-start; gap: 4px; }
  [part~="unit"] { box-sizing: border-box; width: 64px; min-height: 48px; margin: 0; border: 1px solid currentColor; background: transparent; color: inherit; font: inherit; font-size: 1.5em; text-align: center; }
  button[part~="unit"][part~="current"] { font-weight: bold; text-decoration: underline; border-width: 3px; border-style: double; }
  input[part~="unit"].invalid { border-style: double; border-width: 3px; }
  [part="separator"] { align-self: center; font-size: 1.5em; }
  [part="caption"] { display: block; font-size: .75em; }
  [part="periods"] { display: flex; flex-direction: column; border: 1px solid currentColor; }
  [part~="period"] { flex: 1; min-width: 24px; min-height: 24px; margin: 0; border: 0; background: transparent; color: inherit; font: inherit; }
  [part~="period"][part~="current"] { font-weight: bold; text-decoration: underline; }
  [part="dial"] { position: relative; width: 216px; height: 216px; margin: 0 auto; border: 1px solid currentColor; border-radius: 50%; touch-action: none; user-select: none; cursor: pointer; direction: ltr; }
  [part="dial"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="dial"][aria-disabled="true"] { cursor: default; color: GrayText; }
  [part="number"] { position: absolute; translate: -50% -50%; line-height: 20px; pointer-events: none; }
  [part="number"].disabled { color: GrayText; }
  [part="center"], [part="handle"] { position: absolute; translate: -50% -50%; border-radius: 50%; background: Highlight; pointer-events: none; }
  [part="center"] { left: 50%; top: 50%; width: 8px; height: 8px; }
  [part="handle"] { left: var(--x); top: var(--y); width: 32px; height: 32px; }
  [part="track"] { position: absolute; left: calc(50% - 1px); bottom: 50%; width: 2px; height: var(--length); background: Highlight; transform-origin: bottom; rotate: var(--angle); pointer-events: none; }
  /* The numbers again in the color on Highlight, but only as far as the handle covers them. */
  [part="covered"] { position: absolute; inset: 0; clip-path: circle(16px at var(--x) var(--y)); color: HighlightText; pointer-events: none; }
  /* The number the hand covers stays legible on it, out of range or not. */
  [part="covered"] [part="number"].disabled { color: HighlightText; }
  /* A disabled picker draws its hand in GrayText, and the number it covers in Canvas on it. */
  [part="picker"].disabled :is([part="track"], [part="center"], [part="handle"]) { background: GrayText; }
  [part="picker"].disabled [part="covered"] [part="number"] { color: Canvas; }
  [part="note"] { font-size: .875em; }
  [part="note"]:empty { display: none; }
  [part="mode"] { margin-right: auto; }
`;

/**
 * The time picker in forced colors, the same in every design, where its fills are replaced: dial
 * and units framed in the color of the text, the current unit ringed in Highlight, the hand in
 * Highlight and the number it covers in HighlightText, what is disabled in GrayText at full
 * opacity, a disabled picker in GrayText throughout.
 */
export const timePickerForced = css`
  @media (forced-colors: active) {
    [part="dial"], [part~="unit"] { border: 1px solid CanvasText; }
    [part="picker"] [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part="track"], [part="center"], [part="handle"] { forced-color-adjust: none; background: Highlight; }
    [part="covered"] { forced-color-adjust: none; color: HighlightText; }
    /* What is disabled in GrayText at full opacity, not dimmed further by the design. */
    :is([part="picker"] button:disabled, [part="dial"][aria-disabled="true"], [part="number"].disabled) { color: GrayText !important; opacity: 1 !important; }
    /* A disabled picker in GrayText throughout, its frames, rings and hand too; its buttons keep
       their own colors, Cancel being enabled. */
    [part="picker"].disabled *:not(h5-button) { color: GrayText !important; border-color: GrayText !important; outline-color: GrayText !important; }
    [part="picker"].disabled :is([part="track"], [part="center"], [part="handle"]) { background: GrayText !important; }
    /* The number the hand covers stays legible on it, out of range or not. */
    [part="covered"] [part="number"].disabled { color: HighlightText !important; }
    [part="picker"].disabled [part="covered"] [part="number"] { color: Canvas !important; }
  }
`;
