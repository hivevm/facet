import { css } from 'lit';
import design from '../spec/design.json';
import { DateFieldElement } from '../element';
import { calendarFrame } from '../frame';
import { color } from '../../shared/css';
import { fieldStyles } from '../../shared/field';
import { pickerFieldStyles } from '../../shared/picker-field';

const d = design.sizes.default;
const { calendar } = design.variants;

export class H5DateField extends DateFieldElement {
  declare variant: 'filled' | 'outlined';

  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), calendarFrame(d), css`
    [part="panel"] { background: ${color(calendar.container)}; color: ${color(calendar.text)}; box-shadow: 0 1px 2px rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15); }
    [part="header"] { color: ${color(calendar.title)}; }
    [part="weekday"] { color: ${color(calendar.weekday)}; }
    [part="panel"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(calendar.today)}; color: ${color(calendar.today)}; }
    [part="panel"] [part~="selected"] { background: ${color(calendar.selected)}; color: ${color(calendar.selectedText)}; }
    /* State layer */
    [part="panel"] button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
    [part="panel"] button:not([aria-disabled="true"]):hover::after { opacity: .08; }
    [part="panel"] button:not([aria-disabled="true"]):active::after { opacity: .1; }
    [part="panel"] button:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 1px; }
  `];
}

customElements.define('h5-date-field', H5DateField);
