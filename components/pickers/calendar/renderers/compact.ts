import { css, html } from 'lit';
import design from '../spec/design.compact.json';
import { CalendarElement } from '../element';
import { calendarFrame } from '../frame';
import { px } from '../../../shared/css';
import { icons } from '../../../shared/compact/icons';
import { color, focusRing, tint } from '../../../shared/compact/css';

const d = design.sizes.default;
const c = design.variants.calendar;
/** The range: a light shade of its color. */
const range = css`color-mix(in srgb, ${color(c.range)} 16%, ${color(c.container)})`;

/** Plain in this design: a day is taken over at once, confirm has no effect. */
export class H5Calendar extends CalendarElement {
  protected readonly icons = { previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check };
  protected readonly confirms = false;
  protected actions() { return html``; }

  static styles = [calendarFrame(d), css`
    [part="container"] { background: ${color(c.container)}; color: ${color(c.text)}; }
    [part="weekday"] { color: ${color(c.weekday)}; }
    [part="container"] button:not([aria-disabled="true"]):hover { background: ${tint('transparent', 6)}; }
    [part="container"] button:not([aria-disabled="true"]):active { background: ${tint('transparent', 12)}; }
    [part~="cell"]:is([part~="start"], [part~="between"], [part~="end"]) { background: ${range}; }
    [part~="cell"][part~="start"] { border-radius: ${px(d.dayRadius)} 0 0 ${px(d.dayRadius)}; }
    [part~="cell"][part~="end"] { border-radius: 0 ${px(d.dayRadius)} ${px(d.dayRadius)} 0; }
    [part="container"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(c.today)}; }
    [part="container"] button[part~="selected"]:not(._) { background: ${color(c.selected)}; color: ${color(c.selectedText)}; }
    [part="container"] button:focus-visible { z-index: 1; ${focusRing} outline-offset: 1px; }
    @media (forced-colors: active) { [part~="between"] { outline: 1px solid Highlight; outline-offset: -3px; } }
  `];
}

customElements.define('h5-calendar', H5Calendar);
