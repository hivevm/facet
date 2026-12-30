import { css } from 'lit';
import { px } from '../../components/shared/css';
import { timePickerFrame } from '../../components/shared/pickers/time-picker/frame';
import { color, focusRing, font, tint } from './css';
import { icons } from './icons';
import { compactPanelStyles } from './panel';
import design from './pickers/time-picker.json';

const d = design.sizes.default;
const { dial, input } = design.variants;

/**
 * Compact look of the time picker (shared/pickers/time-picker/view.ts) in the panel of the time
 * field: a smaller dial, and inputs with the outline of the compact fields. Sizes and colors: its
 * specification.
 */
export const compactTimePickerStyles = [compactPanelStyles(d.panelRadius, { container: dial.container, outline: dial.panelOutline }), timePickerFrame(d), css`
  [part="picker"] { background: ${color(dial.container)}; color: ${color(dial.unitText)}; font-family: ${font}; text-align: start; }
  [part="picker"] button { box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  [part="picker"] :is(button, [part="dial"]):focus-visible { ${focusRing} }
  [part="picker"] button:disabled { cursor: default; opacity: .45; }
  [part="headline"] { font-weight: 600; color: ${color(dial.headline)}; }

  [part="clock"] { align-items: center; }
  .units { align-items: center; }
  [part="picker"] [part~="unit"] { background: ${color(dial.unit)}; color: ${color(dial.unitText)}; line-height: ${px(d.unitHeight)}; }
  [part="picker"] button[part~="unit"]:not(:disabled):hover { background: ${tint(color(dial.unit).toString(), 6)}; }
  [part="picker"] [part~="current"][part~="unit"] { background: ${color(dial.current)}; color: ${color(dial.currentText)}; }
  /*
   * Two targets of at least 24 px above each other (WCAG 2.5.8), so the periods are higher than the
   * units.
   */
  [part="periods"] { height: ${px(d.periodHeight)}; border: 1px solid ${color(dial.outline)}; overflow: hidden; }
  [part="picker"] [part~="period"] { color: ${color(dial.period)}; }
  [part="picker"] [part~="period"] + [part~="period"] { border-top: 1px solid ${color(dial.outline)}; }
  [part="picker"] [part~="period"]:not(:disabled):hover { background: ${tint('transparent', 6)}; }
  [part="picker"] [part~="period"][part~="current"] { background: ${color(dial.periodCurrent)}; color: ${color(dial.periodCurrentText)}; }

  [part="dial"] { background: ${color(dial.dial)}; color: ${color(dial.number)}; }
  [part="dial"][aria-disabled="true"] { opacity: .45; }
  [part="number"] { line-height: 20px; }
  [part="number"].disabled { opacity: .45; }
  [part="center"], [part="handle"] { background: ${color(dial.hand)}; }
  [part="track"] { background: ${color(dial.hand)}; }
  [part="covered"] { color: ${color(dial.handText)}; }

  [part="picker"].input [part~="unit"] { background: ${color(input.container)}; color: ${color(input.text)}; box-shadow: inset 0 0 0 1px ${color(input.outline)}; }
  [part="picker"].input [part~="unit"]:focus { box-shadow: inset 0 0 0 2px ${color(input.focus)}; }
  [part="picker"].input [part~="unit"].invalid { box-shadow: inset 0 0 0 2px ${color(design.colors.error)}; }
  [part="caption"] { color: ${color(input.caption)}; }
  [part="note"] { color: ${color(design.colors.error)}; }

  [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
  [part="mode"] { margin-inline-end: auto; }
  @media (forced-colors: active) {
    [part="dial"], [part~="unit"] { border: 1px solid CanvasText; }
    [part="picker"] [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part="track"], [part="center"], [part="handle"] { forced-color-adjust: none; background: Highlight; }
    [part="covered"] { forced-color-adjust: none; color: HighlightText; }
  }
`];

/**
 * The icons of the button that switches between dial and inputs
 * (shared/pickers/time-picker/view.ts).
 */
export const compactTimePickerIcons = { clock: icons.clock, keyboard: icons.keyboard };
