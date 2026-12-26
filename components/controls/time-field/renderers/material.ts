import { css } from 'lit';
import design from '../spec/design.json';
import { TimeFieldElement } from '../element';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { pickerDialogStyles } from '../../../shared/material/picker-dialog';
import { timePicker, timePickerStyles } from '../../../shared/material/time-picker';

const d = design.sizes.default;
const { dial, input } = design.variants;

export class H5TimeField extends TimeFieldElement {
  protected readonly icons = { open: icons.clock };
  protected readonly timePicker = timePicker;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), pickerDialogStyles(d, dial),
    timePickerStyles(d, { dial, input, error: design.colors.error }), css`
    [part="panel"] { width: max-content; border-radius: ${px(d.dialogRadius)}; }
  `];
}

customElements.define('h5-time-field', H5TimeField);
