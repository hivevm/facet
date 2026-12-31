import { css } from 'lit';
import { disabledForced, labelSupportHeadless, px } from '../../shared/css';

interface AreaFileSize {
  labelGap: number; labelSize: number; labelLineHeight: number; padding: number; radius: number; outline: number; outlineDrag: number;
  icon: number; iconGap: number; buttonHeight: number; buttonPadding: number; buttonFontSize: number;
  hintGap: number; hintSize: number; hintLineHeight: number; chooseGap: number; chipGap: number; filesGap: number;
  supportSize: number; supportLineHeight: number;
}

/**
 * Lays out the label, the area with its dashed line, the icon, the button, the hint and the chosen
 * files. The same in every design: the area centers its content, and with files puts their chips at
 * the top, button and hint in a row below; dragging files over it makes the line solid. Sizes,
 * the width, colors and the color of the line in --line, type, the look of the button, the focus
 * ring and the gap above the support are the design's. The button has a line height of 20 px in
 * every design, which no specification sizes.
 */
export const areaFileFrame = (d: AreaFileSize) => css`
  :host { display: inline-block; max-width: 100%; vertical-align: top; }
  [part="field"] { display: flex; flex-direction: column; }
  [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
  [part="label"]:empty { display: none; }
  [part="zone"] {
    display: flex; flex-direction: column; align-items: center; padding: ${px(d.padding)}; border-radius: ${px(d.radius)};
    outline: ${px(d.outline)} dashed var(--line); outline-offset: ${px(-d.outline)}; cursor: pointer; text-align: center;
  }
  .dragging [part="zone"] { outline: ${px(d.outlineDrag)} solid var(--line); outline-offset: ${px(-d.outlineDrag)}; }
  [part="icon"] { width: ${px(d.icon)}; height: ${px(d.icon)}; margin-bottom: ${px(d.iconGap)}; }
  [part="button"] {
    box-sizing: border-box; height: ${px(d.buttonHeight)}; padding: 0 ${px(d.buttonPadding)}; border: 0; cursor: pointer;
    font: inherit; font-size: ${px(d.buttonFontSize)}; line-height: 20px; outline: none;
  }
  [part="hint"] { margin-top: ${px(d.hintGap)}; font-size: ${px(d.hintSize)}; line-height: ${px(d.hintLineHeight)}; }
  [part="icon"][hidden], [part="files"][hidden] { display: none; }
  [part="choose"] { display: flex; flex-direction: column; align-items: center; }
  .with-files [part="zone"] { align-items: stretch; text-align: left; }
  .with-files [part="choose"] { flex-direction: row; flex-wrap: wrap; gap: 0 ${px(d.chooseGap)}; }
  .with-files [part="hint"] { margin-top: 0; }
  [part="files"] { display: flex; flex-wrap: wrap; gap: ${px(d.chipGap)}; margin-bottom: ${px(d.filesGap)}; }
  [part="file"] { max-width: 100%; }
  [part="size"] { font-variant-numeric: tabular-nums; }
  [part="support"] { font-size: ${px(d.supportSize)}; line-height: ${px(d.supportLineHeight)}; }
  [part="support"].empty { display: none; }
  :host([disabled]) [part="zone"] { pointer-events: none; }
`;

/**
 * The file area without a design (ARCH-framework-and-designs §5): the label above an area with a
 * dashed border in the color of the text, in it the chosen files, the button and the hint. An error
 * doubles the border, dragging files over it makes it solid and rings it in Highlight.
 */
export const areaFileHeadless = [labelSupportHeadless, css`
  :host { display: inline-block; vertical-align: top; }
  [part="field"] { display: flex; flex-direction: column; }
  [part="zone"] { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 8px; border: 1px dashed currentColor; border-radius: 2px; cursor: pointer; }
  .error [part="zone"] { border-style: double; border-width: 3px; }
  .dragging [part="zone"] { border-style: solid; outline: 2px solid Highlight; outline-offset: 1px; }
  [part="icon"] { display: none; }
  [part="files"] { display: flex; flex-wrap: wrap; gap: 4px; }
  [part="files"][hidden] { display: none; }
  [part="choose"] { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
  [part="button"] { min-height: 24px; font: inherit; }
  [part="hint"] { font-size: .875em; }
  :host([disabled]) { color: GrayText; }
  :host([disabled]) [part="zone"] { pointer-events: none; }
`];

/**
 * The file area in forced colors, the same in every design: the zone outlined in the color of the
 * text, in Highlight while a file is dragged over it; the button framed in the color of a button's
 * text and the icons in the color of the text; a disabled area in GrayText at full opacity. Each
 * design puts it after its own fills.
 */
export const areaFileForced = css`
  @media (forced-colors: active) {
    [part="zone"] { outline-color: CanvasText; }
    .dragging [part="zone"] { outline-color: Highlight; }
    [part="button"] { border: 1px solid ButtonText; }
    :is([part="icon"], [part="file-icon"]) { fill: CanvasText; }
    ${disabledForced()}
  }
`;
