import { css, html, unsafeCSS } from 'lit';
import { dropdown, px } from '../../components/shared/css';
import { color } from './css';
import { icons } from './icons';
import { baseCalendarStyles } from './calendar';
import type { CalendarLook } from '../../components/shared/pickers/calendar/view';
import design from './pickers/date-range.json';

const d = design.sizes.default;
const c = design.variants.range;
/** Band behind the days of the range, as high as a day. */
const band = (from: string) => css`linear-gradient(${unsafeCSS(from)}, transparent 50%, ${color(c.range)} 50%) center / 100% ${px(d.day)} no-repeat`;

/**
 * Material look of the date range picker (the calendar with range, shared/pickers/calendar/view.ts)
 * in the panel beside the date range field. A day is taken over at once, the band lies between
 * start and end. Sizes and colors: its specification.
 */
export const dateRangeStyles = [css`
  [part="panel"] {
    ${dropdown} padding: 0; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
    /* Where there is no room below or above: in the middle of the window. */
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
    width: ${px(d.panelWidth)}; background: ${color(c.container)};
    box-shadow: 0 1px 3px rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15); font-family: inherit; text-align: start;
  }
  @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }
  @media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }
`, baseCalendarStyles(d, c), css`
  .plain { padding: ${px(d.padding)}; }
  .plain [part="header"] { padding: 0 ${px(d.padding / 2)}; }
  [part="title"] { font-size: ${px(d.title)}; font-weight: 500; }
  .plain [part="month"] { width: ${px(d.cell)}; height: ${px(d.cell)}; border-radius: 50%; }
  .plain [part="calendar"] { margin: 0 auto; }
  /* Before today and selected: they take precedence. */
  [part="picker"] [part~="between"]:not([part~="today"]) { color: ${color(c.rangeText)}; }
  [part~="cell"][part~="between"] { background: ${color(c.range)}; background-size: 100% ${px(d.day)}; background-position: center; background-repeat: no-repeat; }
  [part~="cell"][part~="start"] { background: ${band('to right')}; }
  [part~="cell"][part~="end"] { background: ${band('to left')}; }
  @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -4px; } }
`];

/** Icons, without Cancel and OK: a day is taken over at once. */
export const dateRange: CalendarLook = {
  icons: { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check },
  confirms: false,
  actions: () => html``,
};
