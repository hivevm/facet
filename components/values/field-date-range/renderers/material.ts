import { css } from 'lit';
import design from '../spec/design.json';
import { FieldDateRangeElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles, sideStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { dateRange, dateRangeStyles } from '../../../shared/material/date-range';

const d = design.sizes.default;

export class H5FieldDateRange extends FieldDateRangeElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.cancel;
  protected readonly calendar = dateRange;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), sideStyles(d, design.colors), pickerFieldStyles(design.colors), css`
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
  `, ...dateRangeStyles];
}

customElements.define('h5-field-date-range', H5FieldDateRange);
