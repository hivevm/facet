import { css, html } from 'lit';
import { px } from '../../components/shared/css';
import { color, focusRing, tint } from './css';
import { icons } from './icons';
import { carbonPanelStyles } from './panel';
import type { CalendarLook } from '../../components/shared/pickers/calendar/view';
import design from './pickers/calendar.json';

const d = design.sizes.default;
const c = design.variants.calendar;

interface BaseSize { padding: number; header: number; title: number; cell: number; icon: number; weekdaySize: number; day: number; dayRadius: number; daySize: number }
interface BaseColors { text: string; weekday: string; today: string; selected: string; selectedText: string }

/**
 * What calendar and date range (designs/carbon/date-range.ts) have in common: header, weekdays and
 * days. Sizes and colors: from the specification of the picker.
 */
export const baseCarbonCalendarStyles = (d: BaseSize, c: BaseColors) => css`
  [part="picker"] { box-sizing: border-box; padding: ${px(d.padding)}; color: ${color(c.text)}; }
  [part="header"] { display: flex; align-items: center; justify-content: space-between; height: ${px(d.header)}; }
  [part="title"] { font-size: ${px(d.title)}; font-weight: 600; }
  [part="picker"] button { position: relative; display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  [part="picker"] button[aria-disabled="true"] { cursor: default; opacity: .38; }
  [part="picker"] button:not([aria-disabled="true"]):hover { background: ${tint('transparent', 6)}; }
  [part="picker"] button:not([aria-disabled="true"]):active { background: ${tint('transparent', 12)}; }
  [part="picker"] button:focus-visible { z-index: 1; ${focusRing} }
  [part="month"] { width: ${px(d.cell)}; height: ${px(d.cell)}; border-radius: ${px(d.dayRadius)}; }
  [part="month"] svg { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; margin: auto; fill: currentColor; }
  [part="calendar"] { border-collapse: collapse; }
  [part="calendar"] :is(th, td) { box-sizing: border-box; width: ${px(d.cell)}; height: ${px(d.cell)}; padding: 0; text-align: center; }
  [part="weekday"] { font-size: ${px(d.weekdaySize)}; font-weight: 400; color: ${color(c.weekday)}; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  [part="picker"] [part~="day"] { width: ${px(d.day)}; height: ${px(d.day)}; margin: auto; border-radius: ${px(d.dayRadius)}; font-size: ${px(d.daySize)}; font-variant-numeric: tabular-nums; }
  /* Today: bold, in the link color, with a short line below the number. */
  [part="picker"] [part~="today"] { font-weight: 600; color: ${color(c.today)}; }
  [part="picker"] [part~="today"]::after { content: ""; position: absolute; left: calc(50% - 2px); bottom: 7px; width: 4px; height: 4px; background: currentColor; }
  [part="picker"] [part~="today"][part~="selected"] { color: ${color(c.selectedText)}; }
  [part="picker"] button[part~="selected"]:not(._) { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
  @media (forced-colors: active) { [part~="selected"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;

/**
 * Carbon look of the calendar (shared/pickers/calendar/view.ts) in the panel beside the date field.
 * Sizes and colors: its specification.
 */
export const carbonCalendarStyles = [carbonPanelStyles(d.panelRadius, c), baseCarbonCalendarStyles(d, c)];

/** Plain in this design: a day is taken over at once, without Cancel and OK. */
export const carbonCalendar: CalendarLook = {
  icons: { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check },
  confirms: false,
  actions: () => html``,
};
