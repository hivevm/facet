import { css } from 'lit';
import design from '../spec/design.json';
import { TimeFieldElement } from '../element';
// The time picker of the same design, see the binding.
import '../../../pickers/time-picker/renderers/material';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { pickerDialogStyles } from '../../../shared/material/picker-dialog';

const d = design.sizes.default;

export class H5TimeField extends TimeFieldElement {
  protected readonly icons = { open: icons.clock };
  protected readonly picker = true;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), pickerDialogStyles(d, design.variants.dial), css`
    [part="panel"] { width: max-content; border-radius: ${px(d.dialogRadius)}; }
    /* The dialog draws the container, with its corners. */
    [part="picker"]::part(container) { background: transparent; }
  `];
}

customElements.define('h5-time-field', H5TimeField);
