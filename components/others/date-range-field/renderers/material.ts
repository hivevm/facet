import { css, unsafeCSS } from 'lit';
import design from '../spec/design.json';
import { DateRangeFieldElement } from '../element';
import { calendarFrame } from '../../date-field/frame';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';

const d = design.sizes.default;
const { calendar } = design.variants;
/** Band behind the days of the range, as high as a day. */
const band = (from: string) => css`linear-gradient(${unsafeCSS(from)}, transparent 50%, ${color(calendar.range)} 50%) center / 100% ${px(d.day)} no-repeat`;

export class H5DateRangeField extends DateRangeFieldElement {
  protected readonly icons = { open: icons.calendar, previous: icons.previous, next: icons.next };
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), calendarFrame(d), css`
    :host { width: 320px; }
    .control { display: flex; align-items: baseline; }
    .control input {
      flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
      font: inherit; line-height: inherit; color: inherit; caret-color: inherit;
    }
    .control input::placeholder { color: ${color(design.colors.label)}; opacity: 0; }
    .control:focus-within input::placeholder { opacity: 1; }
    [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; visibility: hidden; }
    :is(.control:focus-within, .populated) [part="separator"] { visibility: visible; }
    .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

    [part="panel"] {
      width: ${px(d.panelWidth)}; background: ${color(calendar.container)}; color: ${color(calendar.text)};
      box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15); font-family: inherit; text-align: start;
    }
    [part="header"] { padding: 0 ${px(d.panelPadding / 2)}; color: ${color(calendar.menu)}; }
    [part="calendar"] { margin: 0 auto; }
    [part="weekday"] { color: ${color(calendar.weekday)}; }
    [part="panel"] [part="month"] { border-radius: 50%; }
    /* State layer */
    [part="panel"] button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
    [part="panel"] button:not([aria-disabled="true"]):hover::after { opacity: .08; }
    [part="panel"] button:not([aria-disabled="true"]):active::after { opacity: .1; }
    [part="panel"] button:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 1px; }

    [part~="cell"][part~="between"] { background: ${color(calendar.range)}; background-size: 100% ${px(d.day)}; background-position: center; background-repeat: no-repeat; }
    [part~="cell"][part~="start"] { background: ${band('to right')}; }
    [part~="cell"][part~="end"] { background: ${band('to left')}; }
    [part="panel"] [part~="between"] { color: ${color(calendar.rangeText)}; }
    [part="panel"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(calendar.today)}; color: ${color(calendar.today)}; }
    [part="panel"] [part~="selected"] { background: ${color(calendar.selected)}; color: ${color(calendar.selectedText)}; }
    @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -4px; } }
  `];
}

customElements.define('h5-date-range-field', H5DateRangeField);
