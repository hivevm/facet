import { css, html } from 'lit';
import design from '../spec/design.json';
import { TimePickerElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { pickerActions } from '../../../shared/material/picker-dialog';
import '../../../controls/icon-button/renderers/material';

const d = design.sizes.default;
const { dial, input } = design.variants;

/** The time picker of the time field: a dial, or inputs to type, and Cancel and OK. */
export class H5TimePicker extends TimePickerElement {
  protected actions(cancel: () => void, confirm: () => void, canConfirm: boolean, toggle: () => void) {
    const typed = this.mode === 'input', m = this.texts.messages;
    return pickerActions(m, cancel, confirm, canConfirm, html`<h5-icon-button part="mode" aria-label=${typed ? m.useClock : m.typeTime} ?disabled=${this.disabled} @click=${toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${typed ? icons.clock : icons.keyboard}</svg></h5-icon-button>`);
  }

  static styles = [css`
    :host { display: block; inline-size: max-content; }
    [part="container"] { box-sizing: border-box; padding: ${px(d.padding)}; background: ${color(dial.container)}; color: var(--md-sys-color-on-surface); font-weight: 400; text-align: start; }
    [part="container"] button { position: relative; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    /* State layer */
    [part="container"] button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
    [part="container"] button:not(:disabled):hover::after { opacity: .08; }
    [part="container"] button:not(:disabled):active::after { opacity: .1; }
    [part="container"] :is(button, [part="dial"]):focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 1px; }
    [part="container"] button:disabled { cursor: default; opacity: .38; }
    [part="headline"] { margin-bottom: ${px(d.headlineGap)}; font-size: ${px(d.headlineSize)}; line-height: ${px(d.headlineLineHeight)}; font-weight: 500; color: ${color(dial.headline)}; }

    /* Always from left to right, like the time itself. */
    [part="clock"] { display: flex; gap: ${px(d.periodGap)}; direction: ltr; justify-content: center; }
    .units { display: flex; }
    [part="container"] [part~="unit"] {
      box-sizing: border-box; width: ${px(d.unitWidth)}; height: ${px(d.unitHeight)}; border-radius: ${px(d.unitRadius)}; background: ${color(dial.unit)}; color: ${color(dial.unitText)};
      font-size: ${px(d.unitSize)}; line-height: 64px; text-align: center; font-variant-numeric: tabular-nums;
    }
    [part="container"] [part~="current"][part~="unit"] { background: ${color(dial.current)}; color: ${color(dial.currentText)}; }
    .dial [part="clock"]:not(.twelve) [part~="unit"] { width: ${px(d.unitWidth24)}; }
    [part="separator"] { width: ${px(d.separator)}; font-size: ${px(d.unitSize)}; line-height: ${px(d.unitHeight - 8)}; text-align: center; color: ${color(dial.unitText)}; }
    [part="periods"] { box-sizing: border-box; display: flex; flex-direction: column; width: ${px(d.periodWidth)}; height: ${px(d.unitHeight)}; border: 1px solid ${color(dial.outline)}; border-radius: ${px(d.unitRadius)}; }
    [part="container"] [part~="period"] { flex: 1; min-height: 0; min-width: 0; color: ${color(dial.period)}; font-size: ${px(d.periodSize)}; font-weight: 500; border-radius: ${px(d.unitRadius - 1)} ${px(d.unitRadius - 1)} 0 0; }
    [part="container"] [part~="period"] + [part~="period"] { border-top: 1px solid ${color(dial.outline)}; border-radius: 0 0 ${px(d.unitRadius - 1)} ${px(d.unitRadius - 1)}; }
    [part="container"] [part~="period"][part~="current"] { background: ${color(dial.periodCurrent)}; color: ${color(dial.periodCurrentText)}; }

    [part="dial"] { position: relative; width: ${px(d.dial)}; height: ${px(d.dial)}; margin: ${px(d.dialGap)} auto 0; border-radius: 50%; background: ${color(dial.dial)}; color: ${color(dial.number)}; touch-action: none; user-select: none; cursor: pointer; direction: ltr; }
    [part="dial"][aria-disabled="true"] { cursor: default; opacity: .38; }
    [part="number"] { position: absolute; translate: -50% -50%; font-size: ${px(d.numberSize)}; line-height: 24px; pointer-events: none; }
    [part="number"].disabled { opacity: .38; }
    [part="center"], [part="handle"] { position: absolute; translate: -50% -50%; border-radius: 50%; background: ${color(dial.hand)}; pointer-events: none; }
    [part="center"] { left: 50%; top: 50%; width: ${px(d.center)}; height: ${px(d.center)}; }
    [part="handle"] { left: var(--x); top: var(--y); width: ${px(d.handle)}; height: ${px(d.handle)}; }
    [part="track"] { position: absolute; left: calc(50% - ${px(d.track / 2)}); bottom: 50%; width: ${px(d.track)}; height: var(--length); background: ${color(dial.hand)}; transform-origin: bottom; rotate: var(--angle); pointer-events: none; }
    /* The numbers again in the color for the handle, but only as far as it covers them. */
    [part="covered"] { position: absolute; inset: 0; clip-path: circle(${px(d.handle / 2)} at var(--x) var(--y)); color: ${color(dial.handText)}; pointer-events: none; }

    .typed { width: ${px(d.unitWidth)}; }
    .input [part~="unit"] { display: block; }
    [part="container"].input [part~="unit"] { height: ${px(d.inputHeight)}; margin: 0; padding: 0; border: 0; outline: 0; font-family: inherit; font-size: ${px(d.inputSize)}; line-height: 52px; background: ${color(input.container)}; color: ${color(input.text)}; caret-color: ${color(input.outline)}; }
    [part="container"].input [part~="unit"]:focus { background: ${color(input.focus)}; color: ${color(input.focusText)}; box-shadow: inset 0 0 0 2px ${color(input.outline)}; }
    [part="container"].input [part~="unit"].invalid { box-shadow: inset 0 0 0 2px ${color(design.colors.error)}; }
    .input [part="separator"] { line-height: ${px(d.inputHeight - 8)}; }
    .input [part="periods"] { height: ${px(d.inputHeight)}; }
    [part="caption"] { display: block; margin-top: ${px(d.captionGap)}; font-size: ${px(d.captionSize)}; line-height: 16px; color: ${color(input.caption)}; }
    [part="note"] { margin-top: 8px; font-size: ${px(d.captionSize)}; line-height: 16px; color: ${color(design.colors.error)}; }
    [part="note"]:empty { display: none; }

    [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: ${px(d.actionsGap)}; }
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
      [part="container"] [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="track"], [part="center"], [part="handle"] { forced-color-adjust: none; background: Highlight; }
      [part="covered"] { forced-color-adjust: none; color: HighlightText; }
    }
  `];
}

customElements.define('h5-time-picker', H5TimePicker);
