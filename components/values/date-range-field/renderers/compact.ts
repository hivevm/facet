import { css } from 'lit';
import design from '../spec/design.compact.json';
import { DateRangeFieldElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color } from '../../../shared/compact/css';
import { compactFieldStyles, compactSideStyles } from '../../../shared/compact/field';
import { compactPickerFieldStyles } from '../../../shared/compact/picker-field';
import { compactDateRange, compactDateRangeStyles } from '../../../shared/compact/date-range';

const d = design.sizes.default;

export class H5DateRangeField extends DateRangeFieldElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.close;
  protected readonly calendar = compactDateRange;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactSideStyles(d, design.colors), compactPickerFieldStyles(design.colors), css`
    :host { width: 260px; }
    .control { display: flex; align-items: center; }
    .control input {
      flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
      font: inherit; line-height: inherit; color: inherit;
    }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; color: ${color(design.colors.supporting)}; }
  `, ...compactDateRangeStyles];
}

customElements.define('h5-date-range-field', H5DateRangeField);
