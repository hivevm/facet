import { css, html } from 'lit';
import design from '../spec/design.compact.json';
import { TimePickerElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color, focusRing, font, tint } from '../../../shared/compact/css';
import '../../../controls/button/renderers/compact';
import '../../../controls/icon-button/renderers/compact';

const d = design.sizes.default;
const { dial, input } = design.variants;

/** A smaller dial, and inputs with the outline of the compact fields. The same keys and parts as in Material. */
export class H5TimePicker extends TimePickerElement {
  protected actions(cancel: () => void, confirm: () => void, canConfirm: boolean, toggle: () => void) {
    const typed = this.mode === 'input', m = this.texts.messages;
    return html`<div part="actions">
      <h5-icon-button part="mode" aria-label=${typed ? m.useClock : m.typeTime} ?disabled=${this.disabled} @click=${toggle}>
        <svg viewBox="0 0 24 24" aria-hidden="true">${typed ? icons.clock : icons.keyboard}</svg></h5-icon-button>
      <h5-button variant="outlined" @click=${cancel}>${m.cancel}</h5-button>
      <h5-button variant="filled" ?disabled=${!canConfirm} @click=${confirm}>${m.ok}</h5-button></div>`;
  }

  static styles = [css`
    :host { display: block; inline-size: max-content; }
    [part="container"] { box-sizing: border-box; padding: ${px(d.padding)}; background: ${color(dial.container)}; color: ${color(dial.unitText)}; font-family: ${font}; text-align: start; }
    [part="container"] button { box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    [part="container"] :is(button, [part="dial"]):focus-visible { ${focusRing} }
    [part="container"] button:disabled { cursor: default; opacity: .45; }
    [part="headline"] { margin-bottom: ${px(d.headlineGap)}; font-size: ${px(d.headlineSize)}; line-height: ${px(d.headlineLineHeight)}; font-weight: 600; color: ${color(dial.headline)}; }

    /* Always from left to right, like the time itself. */
    [part="clock"] { display: flex; gap: ${px(d.periodGap)}; direction: ltr; justify-content: center; }
    .units { display: flex; align-items: center; }
    [part="container"] [part~="unit"] {
      box-sizing: border-box; display: block; width: ${px(d.unitWidth)}; height: ${px(d.unitHeight)}; border-radius: ${px(d.unitRadius)}; background: ${color(dial.unit)}; color: ${color(dial.unitText)};
      font-size: ${px(d.unitSize)}; line-height: ${px(d.unitHeight)}; text-align: center; font-variant-numeric: tabular-nums;
    }
    [part="container"] button[part~="unit"]:not(:disabled):hover { background: ${tint(color(dial.unit).toString(), 6)}; }
    [part="container"] [part~="current"][part~="unit"] { background: ${color(dial.current)}; color: ${color(dial.currentText)}; }
    [part="separator"] { width: ${px(d.separator)}; font-size: ${px(d.unitSize)}; text-align: center; }
    [part="periods"] { box-sizing: border-box; display: flex; flex-direction: column; width: ${px(d.periodWidth)}; height: ${px(d.unitHeight)}; border: 1px solid ${color(dial.outline)}; border-radius: ${px(d.unitRadius)}; overflow: hidden; }
    [part="container"] [part~="period"] { flex: 1; min-height: 0; color: ${color(dial.period)}; font-size: ${px(d.periodSize)}; }
    [part="container"] [part~="period"] + [part~="period"] { border-top: 1px solid ${color(dial.outline)}; }
    [part="container"] [part~="period"]:not(:disabled):hover { background: ${tint('transparent', 6)}; }
    [part="container"] [part~="period"][part~="current"] { background: ${color(dial.periodCurrent)}; color: ${color(dial.periodCurrentText)}; }

    [part="dial"] { position: relative; width: ${px(d.dial)}; height: ${px(d.dial)}; margin: ${px(d.dialGap)} auto 0; border-radius: 50%; background: ${color(dial.dial)}; color: ${color(dial.number)}; touch-action: none; user-select: none; cursor: pointer; direction: ltr; }
    [part="dial"][aria-disabled="true"] { cursor: default; opacity: .45; }
    [part="number"] { position: absolute; translate: -50% -50%; font-size: ${px(d.numberSize)}; line-height: 20px; pointer-events: none; }
    [part="number"].disabled { opacity: .45; }
    [part="center"], [part="handle"] { position: absolute; translate: -50% -50%; border-radius: 50%; background: ${color(dial.hand)}; pointer-events: none; }
    [part="center"] { left: 50%; top: 50%; width: ${px(d.center)}; height: ${px(d.center)}; }
    [part="handle"] { left: var(--x); top: var(--y); width: ${px(d.handle)}; height: ${px(d.handle)}; }
    [part="track"] { position: absolute; left: calc(50% - ${px(d.track / 2)}); bottom: 50%; width: ${px(d.track)}; height: var(--length); background: ${color(dial.hand)}; transform-origin: bottom; rotate: var(--angle); pointer-events: none; }
    /* The numbers again in the color for the handle, but only as far as it covers them. */
    [part="covered"] { position: absolute; inset: 0; clip-path: circle(${px(d.handle / 2)} at var(--x) var(--y)); color: ${color(dial.handText)}; pointer-events: none; }

    .typed { width: ${px(d.unitWidth)}; }
    [part="container"].input [part~="unit"] { margin: 0; padding: 0; border: 0; outline: 0; font-family: inherit; background: ${color(input.container)}; color: ${color(input.text)}; box-shadow: inset 0 0 0 1px ${color(input.outline)}; }
    [part="container"].input [part~="unit"]:focus { box-shadow: inset 0 0 0 2px ${color(input.focus)}; }
    [part="container"].input [part~="unit"].invalid { box-shadow: inset 0 0 0 2px ${color(design.colors.error)}; }
    [part="caption"] { display: block; margin-top: ${px(d.captionGap)}; font-size: ${px(d.captionSize)}; line-height: 16px; color: ${color(input.caption)}; }
    [part="note"] { margin-top: 8px; font-size: ${px(d.captionSize)}; line-height: 16px; color: ${color(design.colors.error)}; }
    [part="note"]:empty { display: none; }

    [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: ${px(d.actionsGap)}; }
    [part="mode"] { margin-inline-end: auto; }
    @media (forced-colors: active) {
      [part="dial"], [part~="unit"] { border: 1px solid CanvasText; }
      [part="container"] [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
      [part="track"], [part="center"], [part="handle"] { forced-color-adjust: none; background: Highlight; }
      [part="covered"] { forced-color-adjust: none; color: HighlightText; }
    }
  `];
}

customElements.define('h5-time-picker', H5TimePicker);
