import { css } from 'lit';
import design from '../spec/design.compact.json';
import { DateRangeFieldElement } from '../element';
import { dropdown, px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color } from '../../../shared/compact/css';
import { compactFieldStyles } from '../../../shared/compact/field';
import { compactPickerFieldStyles } from '../../../shared/compact/picker-field';
import { compactCalendar, compactCalendarStyles } from '../../../shared/compact/calendar';

const d = design.sizes.default;
const { calendar } = design.variants;

export class H5DateRangeField extends DateRangeFieldElement {
  protected readonly icons = { open: icons.calendar };
  protected readonly calendar = compactCalendar;
  constructor() { super('outlined'); }

  static styles = [compactFieldStyles(d, { ...design.colors, ...design.variants.outlined }), compactPickerFieldStyles(d, design.colors), css`
    :host { width: 260px; }
    .control { display: flex; align-items: center; }
    .control input {
      flex: 1; width: 0; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
      font: inherit; line-height: inherit; color: inherit;
    }
    .control input::placeholder { color: ${color(design.colors.supporting)}; opacity: 1; }
    [part="separator"] { flex: none; padding: 0 ${px(d.separatorGap)}; color: ${color(design.colors.supporting)}; }

    [part="panel"] {
      ${dropdown} padding: 0; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
      /* Where there is no room below or above: in the middle of the window. */
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
      background: ${color(calendar.container)}; box-shadow: inset 0 0 0 1px ${color(calendar.outline)}, 0 4px 16px rgb(0 0 0 / .16);
    }
    @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
    @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
  `, compactCalendarStyles(d, calendar)];
}

customElements.define('h5-date-range-field', H5DateRangeField);
