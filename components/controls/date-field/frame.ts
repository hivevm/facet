import { css } from 'lit';
import { dropdown, px } from '../../shared/css';

interface CalendarSize {
  panelPadding: number; panelRadius: number; header: number; title: number; cell: number; day: number; dayRadius: number; daySize: number; weekdaySize: number; icon: number;
}

/** Place and arrangement of the calendar. The same in every design, only sizes and colors differ. */
export const calendarFrame = (d: CalendarSize) => css`
  [part="panel"] {
    ${dropdown} padding: ${px(d.panelPadding)}; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
    /* Where there is no room below or above: in the middle of the window. */
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
  }
  @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
  [part="header"] { display: flex; align-items: center; justify-content: space-between; height: ${px(d.header)}; }
  [part="title"] { font-size: ${px(d.title)}; font-weight: 500; }
  [part="panel"] button { position: relative; display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  [part="panel"] button[aria-disabled="true"] { cursor: default; opacity: .38; }
  [part="month"] { width: ${px(d.cell)}; height: ${px(d.cell)}; border-radius: ${px(d.dayRadius)}; }
  [part="month"] svg { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; margin: auto; fill: currentColor; }
  [part="calendar"] { border-collapse: collapse; }
  [part="calendar"] :is(th, td) { box-sizing: border-box; width: ${px(d.cell)}; height: ${px(d.cell)}; padding: 0; text-align: center; }
  [part="weekday"] { font-size: ${px(d.weekdaySize)}; font-weight: 400; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  [part="panel"] [part~="day"] { width: ${px(d.day)}; height: ${px(d.day)}; margin: auto; border-radius: ${px(d.dayRadius)}; font-size: ${px(d.daySize)}; font-variant-numeric: tabular-nums; }
  @media (forced-colors: active) {
    [part="panel"] { border: 1px solid CanvasText; }
    [part~="selected"] { outline: 2px solid Highlight; outline-offset: -2px; }
  }
`;
