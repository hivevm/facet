import { css } from 'lit';
import { labelSupportHeadless, optionAreaForced, px } from '../../shared/css';
import { boxForced, boxHeadless } from '../checkbox/frame';

interface AreaCheckboxSize {
  labelSize: number; labelLineHeight: number; gap: number; height: number; lineHeight: number; fontSize: number;
  container: number; radius: number; icon: number; supportSize: number; supportLineHeight: number;
}

/**
 * Lays out the label, the area with its column of options, each a box and its text, and the support
 * below. The same in every design: an option is at least as high as the design asks, its text
 * centred in it; the box keeps its size and holds the check, which shows only when the option is
 * checked, while the mark drawn without a design stays hidden; a disabled option shows no pointer.
 * Type, colors, the padding of the area and the support, the frame of the box, the place of the
 * check in it, the state layer, the focus and the dimming are the design's; forced colors are the
 * frame's.
 */
export const areaCheckboxFrame = (d: AreaCheckboxSize) => css`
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
  [part="mark"] { display: none; }
  [part="container"] { position: relative; flex: none; box-sizing: border-box; width: ${px(d.container)}; height: ${px(d.container)}; border-radius: ${px(d.radius)}; }
  [part="icon"] { position: absolute; width: ${px(d.icon)}; height: ${px(d.icon)}; visibility: hidden; }
  [aria-checked="true"] [part="icon"] { visibility: visible; }
  [part="support"] { font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; }
  [part="support"].empty { display: none; }
  [part="option"]:disabled { cursor: default; }
`;

/**
 * The checkbox area without a design (ARCH-framework-and-designs §5): its label, a column of
 * options of 24 px at least, each a box and its text, and the supporting text.
 */
export const areaCheckboxHeadless = [labelSupportHeadless, boxHeadless('[aria-checked="true"]'), css`
  :host { display: inline-block; vertical-align: top; }
  [part="group"] { display: flex; flex-direction: column; }
  [part="area"] { display: flex; flex-direction: column; gap: 4px; }
  [part="option"] { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
  [part="option"]:disabled { color: GrayText; cursor: default; }
  [part="option"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="state"], [part="icon"] { display: none; }
  .error [part="container"] { border-style: double; border-width: 3px; }
`];

/**
 * The checkbox area in forced colors, the same in every design: the area as optionAreaForced draws
 * it around the box each design draws (box), each checkbox as boxForced draws it, without the state
 * layer. Each design puts it last, as it overrides the look of every state.
 */
export const areaCheckboxForced = (box: string) => css`
  @media (forced-colors: active) {
    ${optionAreaForced(box)}
    ${boxForced('[aria-checked="true"]', ['[part="option"]:disabled', ':host([disabled])'],
      ['[part="option"][aria-checked="true"]:disabled', ':host([disabled]) [aria-checked="true"]'])}
    [part="state"] { display: none; }
  }
`;
