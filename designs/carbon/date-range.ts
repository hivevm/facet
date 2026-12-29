import { css } from 'lit';
import { px } from '../../components/shared/css';
import { color } from './css';
import { carbonPanelStyles } from './panel';
import { baseCarbonCalendarStyles } from './calendar';
import design from './pickers/date-range.json';

const d = design.sizes.default;
const c = design.variants.range;

/**
 * Carbon look of the date range picker (the calendar with range, shared/pickers/calendar/view.ts)
 * in the panel beside the date range field. Sizes and colors: its specification.
 */
export const carbonDateRangeStyles = [carbonPanelStyles(d.panelRadius, c), baseCarbonCalendarStyles(d, c), css`
  /* The range: the highlight of Carbon. */
  [part~="cell"]:is([part~="start"], [part~="between"], [part~="end"]) { background: ${color(c.range)}; }
  [part~="cell"][part~="start"] { border-radius: ${px(d.dayRadius)} 0 0 ${px(d.dayRadius)}; }
  [part~="cell"][part~="end"] { border-radius: 0 ${px(d.dayRadius)} ${px(d.dayRadius)} 0; }
  @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -3px; } }
`];
