import { css } from 'lit';
import design from '../spec/design.json';
import { DateFieldElement } from '../element';
// The calendar of the same design, see the binding.
import '../../../pickers/calendar/renderers/material';
import { dropdown, px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { fieldStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { pickerDialogStyles } from '../../../shared/material/picker-dialog';

const d = design.sizes.default;
const { calendar } = design.variants;

export class H5DateField extends DateFieldElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly confirms = true;
  protected readonly narrow = `(width < ${d.modalBelow}px)`;
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), pickerDialogStyles(d, calendar), css`
    [part="panel"] {
      ${dropdown} width: ${px(d.panelWidth)}; padding: 0; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
      /* Where there is no room below or above: in the middle of the window. */
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
    }
    @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
    /* The panel draws the container, with its corners. */
    [part="picker"] { inline-size: auto; }
    [part="picker"]::part(container) { background: transparent; }
  `];
}

customElements.define('h5-date-field', H5DateField);
