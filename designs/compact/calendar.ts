import { css } from 'lit';
import { px } from '../../components/shared/css';
import { calendarFrame } from '../../components/shared/pickers/calendar/frame';
import { color, focusRing, tint } from './css';
import { icons } from './icons';
import { compactPanelStyles } from './panel';
import design from './pickers/calendar.json';

const d = design.sizes.default;
const c = design.variants.calendar;

interface BaseSize { padding: number; header: number; title: number; cell: number; icon: number; weekdaySize: number; day: number; dayRadius: number; daySize: number }
interface BaseColors { text: string; weekday: string; today: string; selected: string; selectedText: string }

/**
 * What calendar and date range (designs/compact/date-range.ts) have in common: header, weekdays and
 * days. Sizes and colors: from the specification of the picker.
 */
export const baseCompactCalendarStyles = (d: BaseSize, c: BaseColors) => css`
  ${calendarFrame(d)}
  [part="picker"] { padding: ${px(d.padding)}; color: ${color(c.text)}; }
  [part="title"] { font-size: ${px(d.title)}; font-weight: 500; }
  [part="picker"] button[aria-disabled="true"] { cursor: default; opacity: .38; }
  [part="picker"] button:not([aria-disabled="true"]):hover { background: ${tint('transparent', 6)}; }
  [part="picker"] button:not([aria-disabled="true"]):active { background: ${tint('transparent', 12)}; }
  [part="picker"] button:focus-visible { z-index: 1; ${focusRing} outline-offset: 1px; }
  [part="month"] { width: ${px(d.cell)}; height: ${px(d.cell)}; border-radius: ${px(d.dayRadius)}; }
  [part="weekday"] { color: ${color(c.weekday)}; }
  [part="picker"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(c.today)}; }
  [part="picker"] button[part~="selected"]:not(._) { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
  @media (forced-colors: active) { [part~="selected"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;

/**
 * Compact look of the calendar (shared/pickers/calendar/view.ts) in the panel beside the date
 * field. Sizes and colors: its specification.
 */
export const compactCalendarStyles = [compactPanelStyles(d.panelRadius, c), baseCompactCalendarStyles(d, c)];

/**
 * The icons of the calendar by their meaning (shared/pickers/calendar/view.ts), also of the date
 * range.
 */
export const compactCalendarIcons = { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check };
