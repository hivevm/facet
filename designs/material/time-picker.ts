import { css } from 'lit';
import { px } from '../../components/shared/css';
import { timePickerFrame } from '../../components/shared/pickers/time-picker/frame';
import { color } from './css';
import { icons } from './icons';
import { pickerDialogStyles } from './picker-dialog';
import design from './pickers/time-picker.json';

const d = design.sizes.default;
const { dial, input } = design.variants;

/**
 * Material look of the time picker (shared/pickers/time-picker/view.ts) in the modal dialog of the
 * time field. Sizes and colors: its specification.
 */
export const timePickerStyles = [pickerDialogStyles(d, dial), timePickerFrame(d), css`
  [part="panel"] { width: max-content; border-radius: ${px(d.dialogRadius)}; }
  [part="headline"] { font-weight: 500; color: ${color(dial.headline)}; }

  [part="picker"] [part~="unit"] { background: ${color(dial.unit)}; color: ${color(dial.unitText)}; line-height: 64px; }
  [part="picker"] [part~="current"][part~="unit"] { background: ${color(dial.current)}; color: ${color(dial.currentText)}; }
  .dial [part="clock"]:not(.twelve) [part~="unit"] { width: ${px(d.unitWidth24)}; }
  [part="separator"] { line-height: ${px(d.unitHeight - 8)}; color: ${color(dial.unitText)}; }
  [part="periods"] { height: ${px(d.unitHeight)}; border: 1px solid ${color(dial.outline)}; }
  [part="picker"] [part~="period"] { min-width: 0; color: ${color(dial.period)}; font-weight: 500; border-radius: ${px(d.unitRadius - 1)} ${px(d.unitRadius - 1)} 0 0; }
  [part="picker"] [part~="period"] + [part~="period"] { border-top: 1px solid ${color(dial.outline)}; border-radius: 0 0 ${px(d.unitRadius - 1)} ${px(d.unitRadius - 1)}; }
  [part="picker"] [part~="period"][part~="current"] { background: ${color(dial.periodCurrent)}; color: ${color(dial.periodCurrentText)}; }

  [part="dial"] { background: ${color(dial.dial)}; color: ${color(dial.number)}; }
  [part="dial"][aria-disabled="true"] { opacity: .38; }
  [part="number"] { line-height: 24px; }
  [part="number"].disabled { opacity: .38; }
  [part="center"], [part="handle"] { background: ${color(dial.hand)}; }
  [part="track"] { background: ${color(dial.hand)}; }
  [part="covered"] { color: ${color(dial.handText)}; }

  [part="picker"].input [part~="unit"] { height: ${px(d.inputHeight)}; font-size: ${px(d.inputSize)}; line-height: 52px; background: ${color(input.container)}; color: ${color(input.text)}; caret-color: ${color(input.outline)}; }
  [part="picker"].input [part~="unit"]:focus { background: ${color(input.focus)}; color: ${color(input.focusText)}; box-shadow: inset 0 0 0 2px ${color(input.outline)}; }
  [part="picker"].input [part~="unit"].invalid { box-shadow: inset 0 0 0 2px ${color(design.colors.error)}; }
  .input [part="separator"] { line-height: ${px(d.inputHeight - 8)}; }
  .input [part="periods"] { height: ${px(d.inputHeight)}; }
  [part="caption"] { color: ${color(input.caption)}; }
  [part="note"] { color: ${color(design.colors.error)}; }

  [part="mode"] { margin: 0 auto 0 -8px; }

  /* Low windows, such as a phone on its side: the dial beside the time. */
  @media (max-height: 540px) and (min-width: 600px) {
    .modal.dial { display: grid; grid-template-columns: auto auto; grid-template-rows: auto 1fr; column-gap: ${px(d.dialGap)}; }
    .modal.dial [part="clock"] { flex-direction: column; align-self: center; }
    .modal.dial [part="clock"]:not(.twelve) [part~="unit"] { width: ${px(d.unitWidth)}; }
    .modal.dial [part="periods"] { flex-direction: row; width: 100%; height: 38px; }
    .modal.dial [part~="period"] { border-radius: ${px(d.unitRadius - 1)} 0 0 ${px(d.unitRadius - 1)}; }
    .modal.dial [part~="period"] + [part~="period"] { border-top: 0; border-left: 1px solid ${color(dial.outline)}; border-radius: 0 ${px(d.unitRadius - 1)} ${px(d.unitRadius - 1)} 0; }
    .modal.dial [part="dial"] { grid-area: 1 / 2 / span 2; margin: 0; }
    .modal.dial [part="actions"] { grid-column: span 2; margin-top: 12px; }
    .modal.dial { padding-bottom: 12px; }
  }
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
export const timePickerIcons = { clock: icons.clock, keyboard: icons.keyboard };
