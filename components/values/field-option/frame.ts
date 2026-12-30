import { css } from 'lit';
import { fieldHeadless } from '../../shared/css';
import { optionListHeadless } from '../../shared/pickers/option-list/frame';
import { tooltipHeadless } from '../../others/tooltip/frame';

/**
 * What the option field and the chip area share without a design (ARCH-framework-and-designs §5):
 * a field with a button of 24 px that draws a glyph in place of its icon, hidden from screen
 * readers as the button is, the list of options below it. With multiple, the chosen values stand on
 * a line of their own above the input, in the box.
 */
export const optionFieldHeadless = [tooltipHeadless, fieldHeadless, optionListHeadless, css`
  .trailing > [part="button"] { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; cursor: pointer; }
  .trailing > [part="button"]::before { content: "▾"; }
  :host([multiple]) [part="field"]::before { grid-row: 2 / 4; }
  :host([multiple]) :is([part="leading"], .trailing) { grid-row: 2 / 4; }
  :host([multiple]) [part="field"] > .control { grid-row: 3; }
  [part="chips"] { grid-row: 2; grid-column: 2 / 5; display: flex; flex-wrap: wrap; gap: 4px; min-width: 0; padding: 4px 4px 0; }
  [part="chips"]:empty, [part="chips"][hidden] { display: none; }
`];

/**
 * The option field without a design: its chosen values are framed, each with a "×" drawn in place
 * of its icon; the field hides them from screen readers and describes the input with them.
 */
export const fieldOptionHeadless = [optionFieldHeadless, css`
  [part="chip"] {
    display: inline-flex; align-items: center; gap: 4px; box-sizing: border-box; max-width: 100%; min-height: 24px; padding: 0 4px;
    border: 1px solid currentColor; border-radius: 2px; cursor: pointer;
  }
  [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="remove"] { display: none; }
  [part="chip"]::after { content: "×"; }
`];
