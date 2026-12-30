import { css } from 'lit';
import { px } from '../../components/shared/css';
import { tooltipLook } from './tooltip';
import { color } from './css';

interface FieldSize {
  height: number; padding: number; paddingBlock: number; radius: number; outline: number; outlineFocus: number;
  fontSize: number; lineHeight: number; labelSize: number; labelLineHeight: number; supportSize: number; supportLineHeight: number; supportGap: number;
}
interface FieldVariants { filled: { container: string }; outlined: { outline: string } }
interface FieldColors { input: string; label: string; supporting: string; hover: string; focus: string; error: string }


/**
 * Frame of text field, select and color field: container, floating label, supporting text. Expects
 * the parts field, label and support, and the class "control" on the element with the value. The
 * field has the class "populated" when there is a value and "error" when there is an error.
 */
export const fieldStyles = (d: FieldSize, { filled, outlined }: FieldVariants, c: FieldColors) => css`
  :host { display: inline-block; width: 260px; font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
  [part="field"] {
    --line: ${color(outlined.outline)}; --width: ${px(d.outline)}; --layer: 0%;
    position: relative; height: ${px(d.height)}; border-radius: ${px(d.radius)};
  }
  [part="field"]:hover { --line: ${color(c.hover)}; --layer: 8%; }
  [part="field"]:focus-within { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; --layer: 10%; }
  [part="field"].error { --line: ${color(c.error)}; }
  :host([variant="filled"]) [part="field"] { background: color-mix(in srgb, ${color(c.hover)} var(--layer), ${color(filled.container)}); }
  :host([variant="outlined"]) [part="field"] { box-shadow: inset 0 0 0 var(--width) var(--line); }

  .control {
    box-sizing: border-box; width: 100%; height: 100%; border: 0; outline: 0; background: transparent;
    padding: ${px(d.height - d.paddingBlock - d.lineHeight)} ${px(d.padding)} ${px(d.paddingBlock)}; border-radius: inherit;
    font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)};
    color: ${color(c.input)}; caret-color: ${color(c.focus)};
  }
  [part="label"] {
    position: absolute; left: ${px(d.padding)}; top: 50%; transform: translateY(-50%); pointer-events: none;
    font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(c.label)};
  }
  [part="field"]:is(:focus-within, .populated) [part="label"] {
    top: ${px(d.paddingBlock + d.labelLineHeight / 2)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)};
  }
  [part="field"]:focus-within [part="label"] { color: ${color(c.focus)}; }
  [part="field"].error [part="label"] { color: ${color(c.error)}; }
  /*
   * Without a label, named by aria-label or aria-labelledby (ACC-names-from-page), the text stands
   * in the middle, as in a field of Material 3 without label.
   */
  [part="field"]:has([part="label"]:empty) .control:not(textarea) { padding-top: ${px((d.height - d.lineHeight) / 2)}; padding-bottom: ${px((d.height - d.lineHeight) / 2)}; }

  [part="support"] { min-height: ${px(d.supportLineHeight)}; padding: ${px(d.supportGap)} ${px(d.padding)} 0; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)}; }
  [part="support"].error { color: ${color(c.error)}; }
  :host([disabled]) { opacity: .38; }
  :host([disabled]) [part="field"] { pointer-events: none; }
  /*
   * Read-only (CMP-read-only-and-hints): the text as it is, in a frame of a fine line without
   * container and state layer; the focus stays visible.
   */
  :host([readonly]) [part="field"] { --layer: 0%; background: transparent !important; }
  :host([readonly]) [part="field"]:not(:focus-within) { --line: ${color('outline-variant')}; --width: ${px(d.outline)}; }
  :host([readonly]) [part="field"] { box-shadow: inset 0 0 0 var(--width) var(--line); }
  /* Backgrounds and shadows are not shown there. */
  @media (forced-colors: active) {
    [part="field"] { outline: ${px(d.outline)} solid CanvasText; outline-offset: ${px(-d.outline)}; }
    [part="field"]:focus-within { outline: ${px(d.outlineFocus)} solid Highlight; outline-offset: ${px(-d.outlineFocus)}; }
  }
`;

interface SideSize { padding: number; icon: number; iconTarget: number; iconGap: number }

/**
 * The parts beside the input of every field (CMP-fields-share-anatomy, markup:
 * shared/field-parts.ts): the icon before it, the clear button and the button of a picker after it.
 * The buttons are larger than the icon and extend beyond its place. --leading and --end are the
 * room before and after the input, the label keeps to it.
 */
export const sideStyles = (d: SideSize, c: { icon: string; error: string }) => {
  const inset = (d.iconTarget - d.icon) / 2;
  return [tooltipLook, css`
  [part="field"] { --leading: 0px; --end: ${px(d.padding)}; display: flex; align-items: center; }
  [part="field"].with-leading { --leading: ${px(d.icon + d.iconGap)}; }
  [part="field"].with-trailing { --end: calc(var(--buttons) * ${px(d.iconTarget)} + ${px(d.padding + d.iconGap - 2 * inset)}); }
  [part="field"] > .control { flex: 1; width: 0; min-width: 0; }
  .with-leading > .control { padding-left: ${px(d.iconGap)}; }
  .with-trailing > .control { padding-right: ${px(d.iconGap - inset)}; }
  [part="label"] {
    left: calc(${px(d.padding)} + var(--leading)); max-width: calc(100% - ${px(d.padding)} - var(--leading) - var(--end));
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  [part="leading"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; margin-left: ${px(d.padding)}; color: ${color(c.icon)}; }
  [part="leading"][hidden] { display: none; }
  ::slotted([slot="leading-icon"]) { width: 100%; height: 100%; fill: currentColor; }
  .trailing { flex: none; display: flex; align-items: center; margin-right: ${px(d.padding - inset)}; }
  .trailing > * {
    position: relative; flex: none; box-sizing: border-box; width: ${px(d.iconTarget)}; height: ${px(d.iconTarget)}; margin: 0; padding: ${px(inset)};
    border: 0; border-radius: 50%; background: transparent; color: ${color(c.icon)}; cursor: pointer;
  }
  .trailing > *::after { content: ""; position: absolute; inset: 4px; border-radius: 50%; background: currentColor; opacity: 0; pointer-events: none; }
  .trailing > :hover::after { opacity: .08; }
  .trailing > :active::after { opacity: .1; }
  .trailing > :focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -4px; }
  .error .trailing > * { color: ${color(c.error)}; }
  :is([part="clear-icon"], [part="icon"]) { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
`];
};
