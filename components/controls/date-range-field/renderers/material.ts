import { css } from 'lit';
import design from '../spec/design.json';
import { DateRangeFieldElement } from '../element';
// The calendar of the same design, see the binding.
import '../../../pickers/calendar/renderers/material';
import { dropdown, px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';

const d = design.sizes.default;
const { calendar } = design.variants;

export class H5DateRangeField extends DateRangeFieldElement {
  protected readonly icons = { open: icons.calendar };
  constructor() { super('filled'); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), css`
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
      ${dropdown} padding: 0; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
      /* Where there is no room below or above: in the middle of the window. */
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
      width: ${px(d.panelWidth)}; background: ${color(calendar.container)};
      box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15); font-family: inherit; text-align: start;
    }
    @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
    /* The panel draws the container, with its corners. */
    [part="picker"] { inline-size: auto; }
    [part="picker"]::part(container) { background: transparent; }
    @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  `];
}

customElements.define('h5-date-range-field', H5DateRangeField);
