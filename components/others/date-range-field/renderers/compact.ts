import { css } from 'lit';
import design from '../spec/design.compact.json';
import { DateRangeFieldElement } from '../element';
import { calendarFrame } from '../../date-field/frame';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color, focusRing, tint } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';
import { compactPickerFieldStyles } from '../../../shared/compact/picker-field';

const d = design.sizes.default;
const { calendar } = design.variants;
/** The range: a light shade of its color. */
const range = css`color-mix(in srgb, ${color(calendar.range)} 16%, ${color(calendar.container)})`;

export class H5DateRangeField extends DateRangeFieldElement {
  protected readonly icons = { open: icons.calendar, previous: icons.previous, next: icons.next };
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactPickerFieldStyles(d, design.colors), calendarFrame(d), css`
    :host { width: 260px; }
    .control { display: flex; align-items: center; }
    .control input {
      flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
      font: inherit; line-height: inherit; color: inherit;
    }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; color: ${color(design.colors.supporting)}; }

    [part="panel"] { background: ${color(calendar.container)}; color: ${color(calendar.text)}; box-shadow: inset 0 0 0 1px ${color(calendar.outline)}, 0 4px 16px rgb(0 0 0 / .16); }
    [part="weekday"] { color: ${color(calendar.weekday)}; }
    [part="panel"] button:not([aria-disabled="true"]):hover { background: ${tint('transparent', 6)}; }
    [part="panel"] button:not([aria-disabled="true"]):active { background: ${tint('transparent', 12)}; }
    [part~="cell"]:is([part~="start"], [part~="between"], [part~="end"]) { background: ${range}; }
    [part~="cell"][part~="start"] { border-radius: ${px(d.dayRadius)} 0 0 ${px(d.dayRadius)}; }
    [part~="cell"][part~="end"] { border-radius: 0 ${px(d.dayRadius)} ${px(d.dayRadius)} 0; }
    [part="panel"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(calendar.today)}; }
    [part="panel"] button[part~="selected"]:not(._) { background: ${color(calendar.selected)}; color: ${color(calendar.selectedText)}; }
    [part="panel"] button:focus-visible { z-index: 1; ${focusRing} outline-offset: 1px; }
    @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -3px; } }
  `];
}

customElements.define('h5-date-range-field', H5DateRangeField);
