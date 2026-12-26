import { css, html } from 'lit';
import { px } from '../css';
import { color, focusRing, tint } from './css';
import { icons } from './icons';
import type { CalendarLook } from '../pickers/calendar-view';

interface CalendarSize { panelPadding: number; header: number; title: number; cell: number; day: number; dayRadius: number; daySize: number; weekdaySize: number; icon: number }
interface CalendarColors { container: string; text: string; weekday: string; today: string; selected: string; selectedText: string; range?: string }

/** Compact look of the calendar (shared/pickers/calendar-view.ts) in the panel of a field, which draws the container. With range: the color of the band. */
export const compactCalendarStyles = (d: CalendarSize, c: CalendarColors) => css`
  [part="picker"] { box-sizing: border-box; padding: ${px(d.panelPadding)}; color: ${color(c.text)}; }
  [part="header"] { display: flex; align-items: center; justify-content: space-between; height: ${px(d.header)}; }
  [part="title"] { font-size: ${px(d.title)}; font-weight: 500; }
  [part="picker"] button { position: relative; display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  [part="picker"] button[aria-disabled="true"] { cursor: default; opacity: .38; }
  [part="picker"] button:not([aria-disabled="true"]):hover { background: ${tint('transparent', 6)}; }
  [part="picker"] button:not([aria-disabled="true"]):active { background: ${tint('transparent', 12)}; }
  [part="picker"] button:focus-visible { z-index: 1; ${focusRing} outline-offset: 1px; }
  [part="month"] { width: ${px(d.cell)}; height: ${px(d.cell)}; border-radius: ${px(d.dayRadius)}; }
  [part="month"] svg { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; margin: auto; fill: currentColor; }
  [part="calendar"] { border-collapse: collapse; }
  [part="calendar"] :is(th, td) { box-sizing: border-box; width: ${px(d.cell)}; height: ${px(d.cell)}; padding: 0; text-align: center; }
  [part="weekday"] { font-size: ${px(d.weekdaySize)}; font-weight: 400; color: ${color(c.weekday)}; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  [part="picker"] [part~="day"] { width: ${px(d.day)}; height: ${px(d.day)}; margin: auto; border-radius: ${px(d.dayRadius)}; font-size: ${px(d.daySize)}; font-variant-numeric: tabular-nums; }
  ${c.range ? css`
    /* The range: a light shade of its color. */
    [part~="cell"]:is([part~="start"], [part~="between"], [part~="end"]) { background: color-mix(in srgb, ${color(c.range)} 16%, ${color(c.container)}); }
    [part~="cell"][part~="start"] { border-radius: ${px(d.dayRadius)} 0 0 ${px(d.dayRadius)}; }
    [part~="cell"][part~="end"] { border-radius: 0 ${px(d.dayRadius)} ${px(d.dayRadius)} 0; }
    @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -3px; } }` : css``}
  [part="picker"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(c.today)}; }
  [part="picker"] button[part~="selected"]:not(._) { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
  @media (forced-colors: active) { [part~="selected"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;

/** Plain in this design: a day is taken over at once, without Cancel and OK. */
export const compactCalendar: CalendarLook = {
  icons: { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check },
  confirms: false,
  actions: () => html``,
};
