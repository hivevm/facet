import { css } from 'lit';
import { px } from '../../css';

interface CalendarSize { header: number; icon: number; cell: number; weekdaySize: number; day: number; dayRadius: number; daySize: number }

/**
 * Lays out what calendar and date range share, the same in every design: plain buttons; the header
 * with the month between its buttons; the table of weekdays and days in cells of one size, each
 * day centred in its cell, its digits of one width; the names for screen readers only. Spaces,
 * type of the title, colors, the hover, the focus, the dimming, today and the selected day are the
 * design's.
 */
export const calendarFrame = (d: CalendarSize) => css`
  [part="picker"] { box-sizing: border-box; }
  [part="picker"] button { position: relative; display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  [part="header"] { display: flex; align-items: center; justify-content: space-between; height: ${px(d.header)}; }
  [part="month"] svg { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; margin: auto; fill: currentColor; }
  [part="calendar"] { border-collapse: collapse; }
  [part="calendar"] :is(th, td) { box-sizing: border-box; width: ${px(d.cell)}; height: ${px(d.cell)}; padding: 0; text-align: center; }
  [part="weekday"] { font-size: ${px(d.weekdaySize)}; font-weight: 400; }
  [part="picker"] [part~="day"] { width: ${px(d.day)}; height: ${px(d.day)}; margin: auto; border-radius: ${px(d.dayRadius)}; font-size: ${px(d.daySize)}; font-variant-numeric: tabular-nums; }
`;

/**
 * The calendar without a design (ARCH-framework-and-designs §5): native buttons of 24 px at least
 * in the colors of the page. The selected day is bold and framed, today underlined; a range frames
 * its days above and below, so that it shows without color.
 */
export const calendarHeadless = css`
  [part="header"] { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-bottom: 4px; }
  [part="header"] .group { display: flex; align-items: center; }
  [part="title"] { font-weight: bold; }
  [part="picker"] button { min-width: 24px; min-height: 24px; margin: 0; padding: 0 2px; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  [part="picker"] button svg { width: 24px; height: 24px; vertical-align: middle; fill: currentColor; }
  [part="menu-button"] { display: inline-flex; align-items: center; }
  [part="calendar"] { border-collapse: collapse; }
  [part="weekday"] { font-weight: normal; font-size: .875em; }
  [part~="day"] { width: 32px; height: 32px; border-radius: 50%; }
  [part~="day"][part~="today"] { text-decoration: underline; }
  [part~="day"][part~="selected"] { font-weight: bold; outline: 2px solid currentColor; outline-offset: -2px; }
  [part~="day"]:is([part~="outside"], [aria-disabled="true"]) { color: GrayText; }
  /* Borders, which forced colors keep, not shadows. */
  [part~="cell"]:is([part~="start"], [part~="between"], [part~="end"]) { border-block: 1px solid currentColor; }
  [part="choices"] { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; max-height: 240px; overflow-y: auto; }
  [part~="choice"] { display: flex; align-items: center; gap: 4px; }
  [part~="choice"]:not([part~="chosen"]) [part="check"] { visibility: hidden; }
  [part~="choice"][part~="chosen"] { font-weight: bold; }
  [part="top"] { margin-bottom: 8px; }
  [part="headline"] { font-size: 1.5em; }
`;

/**
 * The calendar in forced colors, the same in every design: the selected day and the chosen month or
 * year ringed in Highlight, what is disabled in GrayText at full opacity.
 */
export const calendarForced = css`
  @media (forced-colors: active) {
    :is([part~="selected"], [part~="chosen"]) { outline: 2px solid Highlight; outline-offset: -2px; }
    /* What is disabled in GrayText at full opacity, not dimmed further by the design. */
    [part="picker"] button:is(:disabled, [aria-disabled="true"]) { color: GrayText !important; opacity: 1 !important; }
  }
`;

/**
 * The band of a date range in forced colors, the same in every design, where its fill is replaced:
 * each day between start and end ringed thinly in Highlight, inset by inset px within its cell.
 */
export const dateRangeForced = (inset: number) => css`
  @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: ${px(-inset)}; } }
`;
