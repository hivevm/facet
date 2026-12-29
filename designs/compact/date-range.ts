import { css, html } from 'lit';
import { px } from '../../components/shared/css';
import { color } from './css';
import { icons } from './icons';
import { compactPanelStyles } from './panel';
import { baseCompactCalendarStyles } from './calendar';
import type { CalendarLook } from '../../components/shared/pickers/calendar/view';
import design from './pickers/date-range.json';

const d = design.sizes.default;
const c = design.variants.range;

/**
 * Compact look of the date range picker (the calendar with range, shared/pickers/calendar/view.ts)
 * in the panel beside the date range field. Sizes and colors: its specification.
 */
export const compactDateRangeStyles = [compactPanelStyles(d.panelRadius, c), baseCompactCalendarStyles(d, c), css`
  /* The range: a light shade of its color. */
  [part~="cell"]:is([part~="start"], [part~="between"], [part~="end"]) { background: color-mix(in srgb, ${color(c.range)} 16%, ${color(c.container)}); }
  [part~="cell"][part~="start"] { border-radius: ${px(d.dayRadius)} 0 0 ${px(d.dayRadius)}; }
  [part~="cell"][part~="end"] { border-radius: 0 ${px(d.dayRadius)} ${px(d.dayRadius)} 0; }
  @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -3px; } }
`];

/** Plain in this design: a day is taken over at once, without Cancel and OK. */
export const compactDateRange: CalendarLook = {
  icons: { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check },
  confirms: false,
  actions: () => html``,
};
