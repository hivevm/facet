/**
 * Helpers for the styles of every design. Colors are per design: designs/material/css.ts,
 * designs/compact/css.ts.
 */
import { css, unsafeCSS } from 'lit';

export const px = (n: number) => unsafeCSS(`${n}px`);

/**
 * Places a popover below its field (anchor --field), or where there is room. The height is up to
 * the design entry.
 */
export const dropdown = css`
  position-anchor: --field; position-area: block-end span-inline-end; justify-self: start;
  position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  box-sizing: border-box; inset: auto; margin: 4px 0; border: 0; max-width: calc(100vw - 16px); overflow-y: auto;`;

/**
 * Label and supporting text of a control without a design (ARCH-framework-and-designs §5), in the
 * font and colors of the page: the label above, the text below, each gone while it is empty.
 */
export const labelSupportHeadless = css`
  [part="label"] { display: block; margin-bottom: 4px; }
  [part="label"]:empty { display: none; }
  [part="support"] { margin-top: 4px; font-size: .875em; }
  [part="support"].empty { display: none; }
  :host([disabled]) [part="label"], :host([disabled]) [part="support"] { color: GrayText; }
`;

/**
 * The frame of every field without a design (ARCH-framework-and-designs §5), for the markup of
 * shared/field-element.ts and shared/field-parts.ts: the label above a box in the color of the
 * text, in it the icon before the input, the affixes, the input and the buttons after it; below the
 * supporting text and the counter. The frame of each field adds the tooltip of its buttons. An
 * error doubles the border, read-only dashes it, the focus rings it in Highlight; the buttons are
 * 24 px and draw their icons as text, since there are no icons without a design.
 */
export const fieldHeadless = css`
  :host { display: inline-block; vertical-align: top; }
  [part="field"] { position: relative; display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto auto; align-items: center; }
  [part="field"]::before { content: ""; grid-area: 2 / 1 / 3 / -1; align-self: stretch; border: 1px solid currentColor; border-radius: 2px; pointer-events: none; }
  [part="field"] > * { grid-row: 2; }
  [part="label"] { grid-row: 1; grid-column: 1 / -1; margin-bottom: 4px; }
  [part="label"]:empty { display: none; }
  [part="leading"] { grid-column: 1; display: flex; width: 24px; height: 24px; margin-left: 4px; }
  [part="leading"][hidden] { display: none; }
  ::slotted([slot="leading-icon"]) { width: 100%; height: 100%; fill: currentColor; }
  [part="prefix"] { grid-column: 2; padding-left: 4px; white-space: pre; }
  .control {
    grid-column: 3; box-sizing: border-box; width: 100%; min-width: 0; min-height: 28px; margin: 0; padding: 4px;
    border: 0; outline: none; background: transparent; font: inherit; color: inherit;
  }
  [part="suffix"] { grid-column: 4; padding-right: 4px; white-space: pre; }
  .trailing { grid-column: 5; display: flex; margin-right: 2px; }
  .trailing > button {
    display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; margin: 0; padding: 0;
    border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer;
  }
  .trailing > button:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
  :is([part="clear-icon"], [part="icon"], [part="file-icon"]) { display: none; }
  [part="clear"]::before { content: "×"; font-size: 1.25em; line-height: 1; }
  [part="field"]:focus-within::before { outline: 2px solid Highlight; outline-offset: 1px; }
  [part="field"].error::before { border-style: double; border-width: 3px; }
  :host([readonly]) [part="field"]::before { border-style: dashed; }
  :host([disabled]) { color: GrayText; }
  :host([disabled]) [part="field"] { pointer-events: none; }
  .below { display: flex; gap: 8px; }
  [part="support"] { flex: 1; min-width: 0; margin-top: 4px; font-size: .875em; }
  [part="support"].empty { display: none; }
  [part="counter"] { flex: none; margin-top: 4px; margin-left: auto; font-size: .875em; }
`;

/**
 * A disabled component in forced colors, where the dimming of the design would fade the system
 * colors: in GrayText at full opacity, its lines and icons too. item: the selector of a disabled
 * item within it, or none. To be put inside a forced-colors block.
 */
export const disabledForced = (item = '') => css`
  :host([disabled])${unsafeCSS(item && `, ${item}`)} { opacity: 1 !important; }
  :host([disabled]) *${unsafeCSS(item && `, ${item}, ${item} *`)} {
    color: GrayText !important; fill: GrayText !important; border-color: GrayText !important; outline-color: GrayText !important;
  }
`;

/**
 * A panel beside its field in forced colors, the same in every design, where its shadow is not
 * shown: framed in the color of the text.
 */
export const panelForced = css`@media (forced-colors: active) { [part="panel"] { border: 1px solid CanvasText; } }`;

/**
 * The area of options of the checkbox and radio areas in forced colors, the same in every design:
 * the box each design draws around the options (box) outlined in the color of the text, twice as
 * thick with an error, the focused option ringed in Highlight on its own, and once disabled, the
 * options, label and supporting text in GrayText at full opacity. To be put inside a forced-colors
 * block.
 */
export const optionAreaForced = (box: string) => css`
  ${unsafeCSS(box)} { outline: 1px solid CanvasText !important; outline-offset: -1px !important; }
  .error ${unsafeCSS(box)}, ${unsafeCSS(box)}.error { outline-width: 2px !important; outline-offset: -2px !important; }
  [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  :host([disabled]), [part="option"]:disabled { opacity: 1 !important; }
  :host([disabled]) :is([part="option"], [part="label"], [part="support"]), [part="option"]:disabled { color: GrayText !important; }
`;

/**
 * The chips of the chosen values in a field in forced colors, the same in every design, where their
 * fill is replaced: each outlined in the color of the text.
 */
export const valueChipForced = css`@media (forced-colors: active) { [part="chip"] { outline: 1px solid CanvasText; outline-offset: -1px; } }`;

/**
 * Every field in forced colors, the same in every design, where the colors of the design are
 * replaced: outlined in the color of the text, twice as thick with an error, ringed in Highlight
 * while it holds the focus; once disabled, the field, its label, its content and its supporting
 * text in GrayText at full opacity.
 */
export const fieldForced = css`
  @media (forced-colors: active) {
    [part="field"] { outline: 1px solid CanvasText; outline-offset: -1px; }
    [part="field"].error { outline: 2px solid CanvasText; outline-offset: -2px; }
    [part="field"]:focus-within { outline: 2px solid Highlight; outline-offset: -2px; }
    :host([disabled]) :is([part="field"], .control, [part="label"], [part="support"], [part="counter"], [part="leading"], .trailing > *) { color: GrayText; }
    :host([disabled]) [part="field"] { border-color: GrayText; outline-color: GrayText; }
    :host([disabled]) { opacity: 1 !important; }
  }
`;

/**
 * The button of a field that opens a picker, without a design: a glyph in place of the icon,
 * which its aria-label keeps out of its name.
 */
export const pickerButtonHeadless = css`
  [part="button"]::before { content: "▾"; }
`;

/**
 * The panel of a picker without a design (ARCH-framework-and-designs §5): below its field, framed
 * in the system colors; Cancel and OK at its end; the names only for screen readers hidden.
 */
export const panelHeadless = css`
  [part="field"] { anchor-name: --field; }
  [part="panel"] { ${dropdown} padding: 8px; border: 1px solid CanvasText; background: Canvas; color: CanvasText; max-height: calc(100dvh - 16px); }
  /* The focus rings a control outside it, apart from what marks its state inside. */
  [part="panel"] :is(button, input):focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="actions"] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 8px; }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

/**
 * The mark of a selected item in a list, tree or table without a design
 * (ARCH-framework-and-designs §5): a check drawn by its shape, so that it names nothing; with
 * multiple in a box of 16 px. `selected` is the selector of a selected item around the mark, `self`
 * that of a mark that is checked itself, such as a checkbox; `multiple` that of the host that boxes
 * its marks, none: always boxed.
 */
export const markHeadless = (selected: string, multiple: string, self = ':not(*)') => css`
  [part~="mark"] { position: relative; flex: none; display: inline-block; box-sizing: border-box; width: 16px; height: 16px; vertical-align: middle; }
  [part="check"] { display: none; }
  ${unsafeCSS(selected)} [part~="mark"]::after, [part~="mark"]${unsafeCSS(self)}::after {
    content: ""; position: absolute; left: 4px; top: 0; box-sizing: border-box; width: 6px; height: 11px;
    border: solid; border-width: 0 2px 2px 0; transform: rotate(45deg);
  }
  ${unsafeCSS(multiple)} [part~="mark"] { border: 1px solid currentColor; }
`;
