import { css } from 'lit';
import { labelSupportHeadless, optionAreaForced, px } from '../../shared/css';

interface AreaRadioSize {
  labelSize: number; labelLineHeight: number; gap: number; height: number; lineHeight: number; fontSize: number;
  container: number; dot: number; supportSize: number; supportLineHeight: number;
}

/**
 * Lays out the label, the area with its column of options, each a circle and its text, and the
 * support below. The same in every design: an option is at least as high as the design asks, its
 * text centred in it; the circle keeps its size and holds the dot in its middle, which shows only
 * when the option is selected; a disabled option shows no pointer. Type, colors, the padding of
 * area and support, the line of circle and dot, the state layer, the focus and the dimming are the
 * design's; forced colors are the frame's.
 */
export const areaRadioFrame = (d: AreaRadioSize) => css`
  :host { display: inline-block; vertical-align: top; }
  [part="group"] { display: flex; flex-direction: column; align-items: stretch; }
  [part="area"] { display: flex; flex-direction: column; align-items: start; }
  [part="label"] { font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; cursor: default; }
  [part="label"]:empty { display: none; }
  [part="option"] {
    display: flex; align-items: center; gap: ${px(d.gap)}; min-height: ${px(d.height)}; margin: 0; padding: ${px((d.height - d.lineHeight) / 2)} 0; border: 0;
    background: transparent; outline: none; cursor: pointer; text-align: left;
    font: inherit; font-size: ${px(d.fontSize)}; line-height: ${px(d.lineHeight)}; -webkit-tap-highlight-color: transparent;
  }
  [part="container"] {
    flex: none; display: flex; align-items: center; justify-content: center; box-sizing: border-box;
    width: ${px(d.container)}; height: ${px(d.container)}; border-radius: 50%;
  }
  [part="dot"] { box-sizing: border-box; width: ${px(d.dot)}; height: ${px(d.dot)}; border-radius: 50%; visibility: hidden; }
  [aria-checked="true"] [part="dot"] { visibility: visible; }
  [part="support"] { font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; }
  [part="support"].empty { display: none; }
  [part="option"]:disabled { cursor: default; }
`;

/**
 * The radio area without a design (ARCH-framework-and-designs §5): its label, a column of options
 * of 24 px at least, each a circle in the color of the text with a dot when selected, so that the
 * choice shows without color, and the supporting text.
 */
export const areaRadioHeadless = [labelSupportHeadless, css`
  :host { display: inline-block; vertical-align: top; }
  [part="group"] { display: flex; flex-direction: column; }
  [part="area"] { display: flex; flex-direction: column; gap: 4px; }
  [part="option"] { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
  [part="option"]:disabled { color: GrayText; cursor: default; }
  [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="container"] { position: relative; flex: none; box-sizing: border-box; width: 18px; height: 18px; margin: 3px; border: 2px solid currentColor; border-radius: 50%; }
  [part="dot"] { position: absolute; inset: 3px; border-radius: 50%; }
  [aria-checked="true"] [part="dot"] { background: currentColor; }
  [part="state"] { display: none; }
  .error [part="container"] { border-style: double; border-width: 3px; }
`];

/**
 * The radio area in forced colors, the same in every design: the area as optionAreaForced draws it
 * around the box each design draws (box); each circle and its dot in the color of the text, in
 * Highlight once chosen, in GrayText once disabled. Each design puts it last, as it overrides the
 * look of every state.
 */
export const areaRadioForced = (box: string) => css`
  @media (forced-colors: active) {
    ${optionAreaForced(box)}
    [part="container"] { filter: none !important; }
    [part="option"]:focus-visible [part="container"] { outline: none !important; }
    :is([part="container"], [part="dot"]) { border-color: CanvasText !important; }
    [aria-checked="true"] :is([part="container"], [part="dot"]) { border-color: Highlight !important; }
    [part="option"]:disabled :is([part="container"], [part="dot"]), :host([disabled]) :is([part="container"], [part="dot"]) {
      border-color: GrayText !important;
    }
  }
`;
