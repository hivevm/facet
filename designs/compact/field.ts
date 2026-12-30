import { css } from 'lit';
import { px } from '../../components/shared/css';
import { tooltipLook } from './tooltip';
import { color, focusRing, font, tint } from './css';

interface FieldSize {
  height: number; padding: number; radius: number; outline: number; outlineFocus: number; fontSize: number; lineHeight: number;
  labelSize: number; labelLineHeight: number; labelGap: number; supportSize: number; supportLineHeight: number; supportGap: number;
}
interface FieldColors { input: string; label: string; supporting: string; container: string; outline: string; hover: string; focus: string; error: string }

/**
 * Compact frame of text field, select and color field: label above the container, supporting text
 * below. Same markup as the Material frame, see field.ts. The label is part of the field, so it is
 * placed outside of it here.
 */
export const compactFieldStyles = (d: FieldSize, c: FieldColors) => css`
  :host { display: inline-block; width: 220px; font-family: ${font}; }
  [part="field"] {
    --line: ${color(c.outline)}; --width: ${px(d.outline)};
    position: relative; display: flex; align-items: center; height: ${px(d.height)}; margin-top: ${px(d.labelLineHeight + d.labelGap)};
    border-radius: ${px(d.radius)}; background: ${color(c.container)}; box-shadow: inset 0 0 0 var(--width) var(--line);
  }
  [part="field"]:has([part="label"]:empty) { margin-top: 0; }
  [part="field"]:hover { --line: ${color(c.hover)}; }
  [part="field"]:focus-within { --line: ${color(c.focus)}; --width: ${px(d.outlineFocus)}; }
  [part="field"].error { --line: ${color(c.error)}; }

  .control {
    flex: 1; width: 0; min-width: 0; box-sizing: border-box; height: 100%; padding: 0 ${px(d.padding)}; border: 0; outline: 0; border-radius: inherit;
    background: transparent; font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; color: ${color(c.input)};
  }
  [part="label"] {
    position: absolute; left: 0; bottom: calc(100% + ${px(d.labelGap)}); max-width: 100%;
    font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; font-weight: 500; color: ${color(c.label)};
  }
  [part="label"], .control span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  [part="support"], [part="counter"] {
    padding-top: ${px(d.supportGap)}; font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; color: ${color(c.supporting)};
  }
  [part="support"] { min-height: ${px(d.supportLineHeight)}; }
  [part="support"].empty { min-height: 0; padding: 0; }
  :is([part="support"], [part="counter"]).error { color: ${color(c.error)}; }
  :host([disabled]) { opacity: .45; }
  :host([disabled]) [part="field"] { pointer-events: none; }
  /*
   * Read-only (CMP-read-only-and-hints): the text as it is, without container, in the fine line;
   * the focus stays visible.
   */
  :host([readonly]) [part="field"] { background: transparent; }
  :host([readonly]) [part="field"]:not(:focus-within) { --line: ${color('outline')}; }
  /* Backgrounds and shadows are not shown there. */
  @media (forced-colors: active) {
    [part="field"] { outline: ${px(d.outline)} solid CanvasText; outline-offset: ${px(-d.outline)}; }
    [part="field"]:focus-within { outline: ${px(d.outlineFocus)} solid Highlight; outline-offset: ${px(-d.outlineFocus)}; }
  }
`;

interface SideSize { padding: number; icon: number; iconTarget: number; iconGap: number }

/**
 * Compact look of the parts beside the input of every field (CMP-fields-share-anatomy, markup:
 * shared/field-parts.ts): the icon before it, the clear button and the button of a picker after it.
 * The buttons are larger than the icon and extend beyond its place. --leading and --end: the room
 * before and after the input.
 */
export const compactSideStyles = (d: SideSize, c: { icon: string }) => {
  const inset = (d.iconTarget - d.icon) / 2;
  return [tooltipLook, css`
  [part="field"] { --leading: 0px; --end: ${px(d.padding)}; }
  [part="field"].with-leading { --leading: ${px(d.icon + d.iconGap)}; }
  [part="field"].with-trailing { --end: calc(var(--buttons) * ${px(d.iconTarget)} + ${px(d.padding + d.iconGap - 2 * inset)}); }
  .with-leading > .control { padding-left: ${px(d.iconGap)}; }
  .with-trailing > .control { padding-right: ${px(d.iconGap - inset)}; }
  [part="leading"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; margin-left: ${px(d.padding)}; color: ${color(c.icon)}; }
  [part="leading"][hidden] { display: none; }
  ::slotted([slot="leading-icon"]) { width: 100%; height: 100%; fill: currentColor; }
  .trailing { flex: none; display: flex; align-items: center; margin-right: ${px(d.padding - inset)}; }
  .trailing > * {
    flex: none; box-sizing: border-box; width: ${px(d.iconTarget)}; height: ${px(d.iconTarget)}; margin: 0; padding: ${px(inset)};
    border: 0; border-radius: 4px; background: transparent; color: ${color(c.icon)}; cursor: pointer;
  }
  .trailing > :hover { background: ${tint('transparent', 10)}; }
  .trailing > :active { background: ${tint('transparent', 18)}; }
  .trailing > :focus-visible { ${focusRing} outline-offset: 0; }
  :is([part="clear-icon"], [part="icon"]) { display: block; width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; }
`];
};
