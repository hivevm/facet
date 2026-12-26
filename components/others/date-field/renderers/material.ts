import { css } from 'lit';
import design from '../spec/design.json';
import { DateDialogElement } from '../dialog';
import { dropdown, px } from '../../../shared/css';
import { icons } from '../../../shared/material/icons';
import { color } from '../../../shared/material/css';
import { fieldStyles } from '../../../shared/material/field';
import { pickerFieldStyles } from '../../../shared/material/picker-field';
import { pickerActions, pickerDialogStyles } from '../../../shared/material/picker-dialog';

const d = design.sizes.default;
const { calendar } = design.variants;
/** Height of the weekdays and six weeks. */
const DAYS = 7 * d.cell;

export class H5DateField extends DateDialogElement {
  protected readonly icons = { open: icons.calendar, previous: icons.previous, next: icons.next, menu: icons.arrowDown, chosen: icons.check };
  protected readonly narrow = `(width < ${d.modalBelow}px)`;
  constructor() { super('filled'); }

  protected actions(cancel: () => void, confirm: () => void, canConfirm: boolean) { return pickerActions(this.texts.messages, cancel, confirm, canConfirm); }

  static styles = [fieldStyles(d, design.variants, design.colors), pickerFieldStyles(d, design.colors), pickerDialogStyles(d, calendar), css`
    [part="panel"] {
      ${dropdown} width: ${px(d.panelWidth)}; padding: 0 ${px(d.panelPadding)}; border-radius: ${px(d.panelRadius)}; max-height: calc(100dvh - 16px);
      /* Where there is no room below or above: in the middle of the window. */
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --middle;
    }
    @position-try --middle { position-area: none; inset: 8px; align-self: center; justify-self: center; margin: 0; }

    /* Only in the modal dialog */
    [part="top"] { box-sizing: border-box; height: ${px(d.top)}; margin: 0 ${px(-d.panelPadding)}; padding: 16px 12px 12px 24px; display: flex; flex-direction: column; justify-content: space-between; border-bottom: 1px solid ${color(calendar.divider)}; color: ${color(calendar.menu)}; }
    [part="supporting"] { font-size: ${px(d.menuSize)}; line-height: 20px; font-weight: 500; }
    [part="headline"] { font-size: ${px(d.headlineSize)}; line-height: 40px; white-space: nowrap; }

    [part="header"] { display: flex; align-items: center; justify-content: space-between; height: ${px(d.header)}; color: ${color(calendar.menu)}; }
    .group { display: flex; align-items: center; }
    .modal [part="header"] { height: ${px(d.modalHeader)}; }
    .modal [part="menu-button"] { margin-right: auto; padding-left: 12px; }
    [part="panel"] [part="month"] { flex: none; width: ${px(d.day)}; height: ${px(d.day)}; border-radius: 50%; }
    [part="month"] svg { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; margin: auto; fill: currentColor; }
    [part="header"]:not(.days) [part="month"] { visibility: hidden; }
    [part="panel"] [part="menu-button"] { display: flex; align-items: center; height: ${px(d.menuButton)}; padding: 0 4px 0 8px; border-radius: ${px(d.menuButton / 2)}; font-size: ${px(d.menuSize)}; font-weight: 500; white-space: nowrap; }
    [part="arrow"] { width: ${px(d.menuIcon)}; height: ${px(d.menuIcon)}; margin-left: 4px; fill: currentColor; }
    [part="menu-button"][aria-expanded="true"] [part="arrow"] { rotate: 180deg; }

    [part="calendar"] { border-collapse: collapse; }
    [part="calendar"] :is(th, td) { box-sizing: border-box; width: ${px(d.cell)}; height: ${px(d.cell)}; padding: 0; text-align: center; }
    [part="weekday"] { font-size: ${px(d.weekdaySize)}; font-weight: 400; color: ${color(calendar.weekday)}; }
    [part="panel"] [part~="day"] { display: block; width: ${px(d.day)}; height: ${px(d.day)}; margin: auto; border-radius: ${px(d.dayRadius)}; font-size: ${px(d.daySize)}; font-variant-numeric: tabular-nums; }
    [part="panel"] [part~="outside"] { color: ${color(calendar.outside)}; }
    [part="panel"] [part~="today"] { box-shadow: inset 0 0 0 1px ${color(calendar.today)}; color: ${color(calendar.today)}; }
    [part="panel"] [part~="selected"] { background: ${color(calendar.selected)}; color: ${color(calendar.selectedText)}; }

    /* Months and years instead of the days: a list, in the modal dialog years in three columns. */
    [part="choices"] { box-sizing: border-box; height: ${px(DAYS + d.actions)}; margin: 0 ${px(-d.panelPadding)}; overflow-y: auto; overscroll-behavior: contain; border-top: 1px solid ${color(calendar.divider)}; }
    [part="panel"] [part~="choice"] { display: flex; align-items: center; gap: 16px; width: 100%; height: ${px(d.choice)}; padding: 0 16px; font-size: ${px(d.choiceSize)}; }
    [part="panel"] [part~="choice"]:focus-visible { outline-offset: -3px; }
    [part="check"] { flex: none; visibility: hidden; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
    [part~="chosen"] [part="check"] { visibility: visible; }
    [part="panel"] [part~="chosen"] { background: ${color(calendar.chosen)}; }
    .modal [part="choices"] { height: ${px(DAYS)}; display: grid; grid-template-columns: repeat(3, ${px(d.yearWidth)}); justify-content: space-around; align-content: start; row-gap: 16px; padding: 8px 12px; border-bottom: 1px solid ${color(calendar.divider)}; }
    .modal [part~="choice"] { justify-content: center; width: ${px(d.yearWidth)}; height: ${px(d.yearHeight)}; padding: 0; border-radius: ${px(d.yearHeight / 2)}; color: ${color(calendar.outside)}; }
    .modal [part~="chosen"] { background: ${color(calendar.selected)}; color: ${color(calendar.selectedText)}; }
    .modal [part="check"] { display: none; }

    [part="actions"] { height: ${px(d.actions)}; }
    @media (forced-colors: active) { [part~="selected"], .modal [part~="chosen"] { outline: 2px solid Highlight; outline-offset: -2px; } }
  `];
}

customElements.define('h5-date-field', H5DateField);
