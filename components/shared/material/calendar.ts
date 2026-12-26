import { css, unsafeCSS } from 'lit';
import { px } from '../css';
import { color } from './css';
import { icons } from './icons';
import { pickerActions } from './picker-dialog';
import type { CalendarLook } from '../pickers/calendar-view';

interface CalendarSize { panelPadding: number; header: number; cell: number; day: number; dayRadius: number; daySize: number; weekdaySize: number; icon: number }
interface CalendarColors { text: string; menu: string; weekday: string; today: string; selected: string; selectedText: string }
interface PlainSize { panelPadding: number; cell: number; day: number; title: number }
interface PlainColors { range: string; rangeText: string }
interface ConfirmSize {
  panelPadding: number; day: number; icon: number; menuButton: number; menuSize: number; menuIcon: number; choice: number; choiceSize: number; actions: number;
  cell: number; top: number; headlineSize: number; modalHeader: number; yearWidth: number; yearHeight: number;
}
interface ConfirmColors { menu: string; outside: string; divider: string; chosen: string; selected: string; selectedText: string }

/** Material look of the calendar (shared/pickers/calendar-view.ts) in the panel or dialog of a field, which draws the container. With plainCalendarStyles or confirmCalendarStyles. */
export const calendarStyles = (d: CalendarSize, c: CalendarColors) => css`
  [part="picker"] { box-sizing: border-box; color: ${color(c.text)}; font-weight: 400; text-align: start; }
  [part="picker"] button { position: relative; display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  /* State layer */
  [part="picker"] button::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; opacity: 0; }
  [part="picker"] button:not(:disabled, [aria-disabled="true"]):hover::after { opacity: .08; }
  [part="picker"] button:not(:disabled, [aria-disabled="true"]):active::after { opacity: .1; }
  [part="picker"] button:focus-visible { z-index: 1; outline: 3px solid var(--md-sys-color-secondary); outline-offset: 1px; }
  [part="picker"] button:is(:disabled, [aria-disabled="true"]) { cursor: default; opacity: .38; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

  [part="header"] { display: flex; align-items: center; justify-content: space-between; height: ${px(d.header)}; color: ${color(c.menu)}; }
  [part="month"] svg { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; margin: auto; fill: currentColor; }
  [part="calendar"] { border-collapse: collapse; }
  [part="calendar"] :is(th, td) { box-sizing: border-box; width: ${px(d.cell)}; height: ${px(d.cell)}; padding: 0; text-align: center; }
  [part="weekday"] { font-size: ${px(d.weekdaySize)}; font-weight: 400; color: ${color(c.weekday)}; }
  [part="picker"] [part~="day"] { width: ${px(d.day)}; height: ${px(d.day)}; margin: auto; border-radius: ${px(d.dayRadius)}; font-size: ${px(d.daySize)}; font-variant-numeric: tabular-nums; }
  /* Before selected: it takes precedence. */
  [part="picker"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(c.today)}; color: ${color(c.today)}; }
  [part="picker"] [part~="selected"] { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
  @media (forced-colors: active) { [part~="selected"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;

/** The days of a month, a day is taken over at once. With range: the band between start and end. */
export const plainCalendarStyles = (d: PlainSize, c: PlainColors) => {
  /** Band behind the days of the range, as high as a day. */
  const band = (from: string) => css`linear-gradient(${unsafeCSS(from)}, transparent 50%, ${color(c.range)} 50%) center / 100% ${px(d.day)} no-repeat`;
  return css`
    .plain { padding: ${px(d.panelPadding)}; }
    .plain [part="header"] { padding: 0 ${px(d.panelPadding / 2)}; }
    [part="title"] { font-size: ${px(d.title)}; font-weight: 500; }
    .plain [part="month"] { width: ${px(d.cell)}; height: ${px(d.cell)}; border-radius: 50%; }
    .plain [part="calendar"] { margin: 0 auto; }
    /* Before today and selected: they take precedence. */
    [part="picker"] [part~="between"]:not([part~="today"]) { color: ${color(c.rangeText)}; }
    [part~="cell"][part~="between"] { background: ${color(c.range)}; background-size: 100% ${px(d.day)}; background-position: center; background-repeat: no-repeat; }
    [part~="cell"][part~="start"] { background: ${band('to right')}; }
    [part~="cell"][part~="end"] { background: ${band('to left')}; }
    @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -4px; } }
  `;
};

/** A chosen day is a draft until OK, with menus for month and year. Only in the modal dialog: the top with the headline, the years in three columns. */
export const confirmCalendarStyles = (d: ConfirmSize, c: ConfirmColors) => {
  /** Height of the weekdays and six weeks. */
  const days = 7 * d.cell;
  return css`
    .confirm { padding: 0 ${px(d.panelPadding)}; }
    [part="picker"] [part~="outside"] { color: ${color(c.outside)}; }
    [part="top"] { box-sizing: border-box; height: ${px(d.top)}; margin: 0 ${px(-d.panelPadding)}; padding: 16px 12px 12px 24px; display: flex; flex-direction: column; justify-content: space-between; border-bottom: 1px solid ${color(c.divider)}; color: ${color(c.menu)}; }
    [part="supporting"] { font-size: ${px(d.menuSize)}; line-height: 20px; font-weight: 500; }
    [part="headline"] { font-size: ${px(d.headlineSize)}; line-height: 40px; white-space: nowrap; }
    .group { display: flex; align-items: center; }
    .modal [part="header"] { height: ${px(d.modalHeader)}; }
    .modal [part="menu-button"] { margin-right: auto; padding-left: 12px; }
    .confirm [part="month"] { flex: none; width: ${px(d.day)}; height: ${px(d.day)}; border-radius: 50%; }
    [part="header"]:not(.days) [part="month"] { visibility: hidden; }
    [part="picker"] [part="menu-button"] { display: flex; align-items: center; height: ${px(d.menuButton)}; padding: 0 4px 0 8px; border-radius: ${px(d.menuButton / 2)}; font-size: ${px(d.menuSize)}; font-weight: 500; white-space: nowrap; }
    [part="arrow"] { width: ${px(d.menuIcon)}; height: ${px(d.menuIcon)}; margin-left: 4px; fill: currentColor; }
    [part="menu-button"][aria-expanded="true"] [part="arrow"] { rotate: 180deg; }

    /* Months and years instead of the days: a list, in the modal dialog years in three columns. */
    [part="choices"] { box-sizing: border-box; height: ${px(days + d.actions)}; margin: 0 ${px(-d.panelPadding)}; overflow-y: auto; overscroll-behavior: contain; border-top: 1px solid ${color(c.divider)}; }
    [part="picker"] [part~="choice"] { display: flex; align-items: center; gap: 16px; width: 100%; height: ${px(d.choice)}; padding: 0 16px; font-size: ${px(d.choiceSize)}; }
    [part="picker"] [part~="choice"]:focus-visible { outline-offset: -3px; }
    [part="check"] { flex: none; visibility: hidden; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    [part~="chosen"] [part="check"] { visibility: visible; }
    [part="picker"] [part~="chosen"] { background: ${color(c.chosen)}; }
    .modal [part="choices"] { height: ${px(days)}; display: grid; grid-template-columns: repeat(3, ${px(d.yearWidth)}); justify-content: space-around; align-content: start; row-gap: 16px; padding: 8px 12px; border-bottom: 1px solid ${color(c.divider)}; }
    .modal [part~="choice"] { justify-content: center; width: ${px(d.yearWidth)}; height: ${px(d.yearHeight)}; padding: 0; border-radius: ${px(d.yearHeight / 2)}; color: ${color(c.outside)}; }
    .modal [part~="chosen"] { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
    .modal [part="check"] { display: none; }

    [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; height: ${px(d.actions)}; }
    @media (forced-colors: active) { .modal [part~="chosen"] { outline: 2px solid Highlight; outline-offset: -2px; } }
  `;
};

/** Icons, and Cancel and OK. confirms: whether a chosen day is a draft until OK, see confirmCalendarStyles. */
export const calendar = (confirms: boolean): CalendarLook => ({
  icons: { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check },
  confirms,
  actions: (m, cancel, confirm, canConfirm) => pickerActions(m, cancel, confirm, canConfirm),
});
