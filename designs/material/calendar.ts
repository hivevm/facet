import { css } from 'lit';
import { dropdown, px } from '../../components/shared/css';
import { color } from './css';
import { icons } from './icons';
import { pickerActions, pickerDialogStyles } from './picker-dialog';
import type { CalendarLook } from '../../components/shared/pickers/calendar/view';
import design from './pickers/calendar.json';

const d = design.sizes.default;
const c = design.variants.calendar;
/** Height of the weekdays and six weeks. */
const DAYS = 7 * d.cell;

interface BaseSize { header: number; icon: number; cell: number; weekdaySize: number; day: number; dayRadius: number; daySize: number }
interface BaseColors { text: string; menu: string; weekday: string; today: string; selected: string; selectedText: string }

/**
 * What calendar and date range (designs/material/date-range.ts) have in common: buttons, weekdays
 * and days. Sizes and colors: from the specification of the picker.
 */
export const baseCalendarStyles = (d: BaseSize, c: BaseColors) => css`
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

/**
 * Material look of the calendar (shared/pickers/calendar/view.ts) in the date field: beside the
 * field, in narrow windows a modal dialog. A chosen day is a draft until OK, with menus for month
 * and year. Only in the modal dialog: the top with the headline, the years in three columns. Sizes
 * and colors: its specification.
 */
export const calendarStyles = [pickerDialogStyles(d, c), css`
  [part="panel"] {
    ${dropdown} width: ${px(d.panelWidth)}; padding: 0; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
    /* Where there is no room below or above: in the middle of the window. */
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
  }
  @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
`, baseCalendarStyles(d, c), css`
  .confirm { padding: 0 ${px(d.padding)}; }
  [part="picker"] [part~="outside"] { color: ${color(c.outside)}; }
  [part="top"] { box-sizing: border-box; height: ${px(d.top)}; margin: 0 ${px(-d.padding)}; padding: 16px 12px 12px 24px; display: flex; flex-direction: column; justify-content: space-between; border-bottom: 1px solid ${color(c.divider)}; color: ${color(c.menu)}; }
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
  [part="choices"] { box-sizing: border-box; height: ${px(DAYS + d.actions)}; margin: 0 ${px(-d.padding)}; overflow-y: auto; overscroll-behavior: contain; border-top: 1px solid ${color(c.divider)}; }
  [part="picker"] [part~="choice"] { display: flex; align-items: center; gap: 16px; width: 100%; height: ${px(d.choice)}; padding: 0 16px; font-size: ${px(d.choiceSize)}; }
  [part="picker"] [part~="choice"]:focus-visible { outline-offset: -3px; }
  [part="check"] { flex: none; visibility: hidden; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
  [part~="chosen"] [part="check"] { visibility: visible; }
  [part="picker"] [part~="chosen"] { background: ${color(c.chosen)}; }
  .modal [part="choices"] { height: ${px(DAYS)}; display: grid; grid-template-columns: repeat(3, ${px(d.yearWidth)}); justify-content: space-around; align-content: start; row-gap: 16px; padding: 8px 12px; border-bottom: 1px solid ${color(c.divider)}; }
  .modal [part~="choice"] { justify-content: center; width: ${px(d.yearWidth)}; height: ${px(d.yearHeight)}; padding: 0; border-radius: ${px(d.yearHeight / 2)}; color: ${color(c.outside)}; }
  .modal [part~="chosen"] { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
  .modal [part="check"] { display: none; }

  [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; height: ${px(d.actions)}; }
  @media (forced-colors: active) { .modal [part~="chosen"] { outline: 2px solid Highlight; outline-offset: -2px; } }
`];

/** Media query of the windows in which the calendar opens as a modal dialog. */
export const calendarModal = `(width < ${d.modalBelow}px)`;

/** Icons, and Cancel and OK: a chosen day is a draft until OK. */
export const calendar: CalendarLook = {
  icons: { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check },
  confirms: true,
  actions: (m, cancel, confirm, canConfirm) => pickerActions(m, cancel, confirm, canConfirm),
};
