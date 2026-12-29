import { css } from 'lit';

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
