import { css } from 'lit';
import { fieldHeadless, px } from '../../shared/css';
import { optionListHeadless } from '../../shared/pickers/option-list/frame';
import { tooltipHeadless } from '../../widgets/tooltip/frame';

interface FieldOptionSize {
  chipGap: number; height: number; padding: number; iconTarget: number; icon: number; chipHeight: number; chipRadius: number; chipIcon: number;
}

/**
 * Lays out the option field. The same in every design: the field anchors the list of options and
 * cuts a long value with an ellipsis. With multiple, the chosen values and the input share the
 * lines of the field, which grows with them; icon and buttons stay in the middle; each value is a
 * chip of the design's height, its label cut with an ellipsis, its remove icon beside it. The
 * spaces of field, input and chip, the line of the chip, type, colors and the hover are the
 * design's.
 */
export const fieldOptionFrame = (d: FieldOptionSize) => css`
  [part="field"] { anchor-name: --field; }
  .control { text-overflow: ellipsis; }
  :host([multiple]) [part="field"] { flex-wrap: wrap; gap: ${px(d.chipGap)}; box-sizing: border-box; height: auto; min-height: ${px(d.height)}; }
  :host([multiple]) :is([part="leading"], .trailing) { position: absolute; top: 50%; transform: translateY(-50%); margin: 0; }
  :host([multiple]) [part="leading"] { left: ${px(d.padding)}; }
  :host([multiple]) .trailing { right: ${px(d.padding - (d.iconTarget - d.icon) / 2)}; }
  :host([multiple]) .control { flex: 1 1 64px; width: auto; min-width: 64px; }
  [part="chips"] { display: contents; }
  [part="chip"] {
    display: inline-flex; align-items: center; gap: 2px; box-sizing: border-box; max-width: 100%; height: ${px(d.chipHeight)};
    border-radius: ${px(d.chipRadius)}; cursor: pointer;
  }
  [part="chip-label"] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="remove"] { flex: none; width: ${px(d.chipIcon)}; height: ${px(d.chipIcon)}; fill: currentColor; }
`;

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
