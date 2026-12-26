import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { FieldDateRangeElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/carbon/icons';
import { color } from '../../../shared/carbon/css';
import { carbonFieldStyles, carbonSideStyles } from '../../../shared/carbon/field';
import { carbonPickerFieldStyles } from '../../../shared/carbon/picker-field';
import { carbonDateRange, carbonDateRangeStyles } from '../../../shared/carbon/date-range';

const d = design.sizes.default;

export class H5FieldDateRange extends FieldDateRangeElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly clearIcon = icons.close;
  protected readonly calendar = carbonDateRange;
  constructor() { super('outlined'); }

  static styles = [carbonFieldStyles(d, { ...design.colors, ...design.variants.outlined }), carbonSideStyles(d, design.colors), carbonPickerFieldStyles(design.colors), css`
    :host { width: 260px; }
    .control { display: flex; align-items: center; }
    .control input {
      flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
      font: inherit; line-height: inherit; color: inherit;
    }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; color: ${color(design.colors.supporting)}; }
  `, ...carbonDateRangeStyles];
}

customElements.define('h5-field-date-range', H5FieldDateRange);
