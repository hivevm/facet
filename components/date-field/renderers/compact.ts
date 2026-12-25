import { css } from 'lit';
import design from '../spec/design.compact.json';
import { DateFieldElement } from '../element';
import { calendarFrame } from '../frame';
import { color, focusRing, tint } from '../../shared/compact';
import { compactFieldStyles } from '../../shared/compact-field';
import { compactPickerFieldStyles } from '../../shared/compact-picker-field';

const d = design.sizes.default;
const { calendar } = design.variants;

export class H5CompactDateField extends DateFieldElement {
  declare variant: 'outlined';

  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactPickerFieldStyles(d, design.colors), calendarFrame(d), css`
    [part="panel"] { background: ${color(calendar.container)}; color: ${color(calendar.text)}; box-shadow: inset 0 0 0 1px ${color(calendar.outline)}, 0 4px 16px rgb(0 0 0 / .16); }
    [part="weekday"] { color: ${color(calendar.weekday)}; }
    [part="panel"] button:not([aria-disabled="true"]):hover { background: ${tint('transparent', 6)}; }
    [part="panel"] button:not([aria-disabled="true"]):active { background: ${tint('transparent', 12)}; }
    [part="panel"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(calendar.today)}; }
    [part="panel"] button[part~="selected"]:not(._) { background: ${color(calendar.selected)}; color: ${color(calendar.selectedText)}; }
    [part="panel"] button:focus-visible { z-index: 1; ${focusRing} outline-offset: 1px; }
  `];
}

customElements.define('h5-compact-date-field', H5CompactDateField);
