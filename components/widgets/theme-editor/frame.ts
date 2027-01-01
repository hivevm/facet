import { css } from 'lit';
import { px } from '../../shared/css';

interface ThemeEditorSize {
  width: number; labelGap: number; labelSize: number; labelLineHeight: number; rowGap: number; gap: number; deriveGap: number;
  fieldWidth: number; fieldTop: number; fieldHeight: number; imageButton: number; suggestion: number; suggestionGap: number;
  icon: number; statusSize: number; tonesMinWidth: number; toneHeight: number; toneRadius: number; button: number; actionsGap: number;
}

/**
 * Lays out the label, the source color, the image and its suggestions above a line, then a row per
 * palette: its tones, its field and its reset button, always in one row, the tones taking the room
 * that is left. The same in every design: tones, suggestions and buttons sit at the middle of the
 * fields beside them, the suggestion in use shows its check, and the status and the actions follow.
 * Sizes, type, colors, the line, the shape of a suggestion, the focus ring and the dimming of a
 * disabled suggestion are the design's.
 */
export const themeEditorFrame = (d: ThemeEditorSize) => css`
  :host { display: block; max-width: ${px(d.width)}; }
  [part="label"] { margin-bottom: ${px(d.labelGap)}; font-size: ${px(d.labelSize)}; line-height: ${px(d.labelLineHeight)}; }
  [part="label"]:empty { display: none; }
  [part="palettes"] { display: flex; flex-direction: column; gap: ${px(d.rowGap)}; }
  [part="derive"] {
    display: flex; flex-wrap: wrap; align-items: flex-start; gap: ${px(d.gap)};
    padding-bottom: ${px(d.deriveGap)}; margin-bottom: ${px(d.deriveGap - d.rowGap)};
  }
  [part="source"] { flex: 0 1 ${px(d.fieldWidth)}; min-width: 0; }
  [part="image"] { margin-top: ${px(d.fieldTop + (d.fieldHeight - d.imageButton) / 2)}; }
  [part="suggestions"] { display: flex; gap: ${px(d.suggestionGap)}; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.suggestion) / 2)}; }
  [part="suggestion"] {
    display: grid; place-items: center; width: ${px(d.suggestion)}; height: ${px(d.suggestion)}; padding: 0; border: 0; cursor: pointer;
  }
  [part="suggestion"] svg { width: ${px(d.icon)}; height: ${px(d.icon)}; fill: currentColor; visibility: hidden; }
  [part="suggestion"][aria-pressed="true"] svg { visibility: visible; }
  [part="suggestion"]:disabled { cursor: default; }
  [part="status"] { flex-basis: 100%; font-size: ${px(d.statusSize)}; }
  [part="status"]:empty { display: none; }
  [part="palette"] { display: flex; align-items: flex-start; gap: ${px(d.gap)}; }
  [part="tones"] {
    display: flex; flex: 1 1 0; min-width: ${px(d.tonesMinWidth)}; height: ${px(d.toneHeight)}; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.toneHeight) / 2)};
    border-radius: ${px(d.toneRadius)}; overflow: hidden;
  }
  [part="tone"] { flex: 1; }
  [part="field"] { flex: 0 0 ${px(d.fieldWidth)}; min-width: 0; }
  [part="reset"] { flex: none; margin-top: ${px(d.fieldTop + (d.fieldHeight - d.button) / 2)}; }
  [part="actions"] { margin-top: ${px(d.actionsGap)}; }
`;

/**
 * The theme editor without a design (ARCH-framework-and-designs §5): the source color, the image
 * and its colors above a line, then a row per palette, its tones framed in the color of the text
 * beside its field and its reset button; the suggestion in use checked by "✓", the focus ringed in
 * Highlight.
 */
export const themeEditorHeadless = css`
  :host { display: block; max-width: 480px; }
  [part="label"] { margin-bottom: 8px; }
  [part="label"]:empty { display: none; }
  [part="palettes"] { display: flex; flex-direction: column; gap: 8px; }
  [part="derive"] { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding-bottom: 16px; margin-bottom: 8px; border-bottom: 1px solid currentColor; }
  [part="source"], [part="field"] { flex: 0 1 160px; min-width: 0; }
  [part="suggestions"] { display: flex; gap: 6px; }
  [part="suggestion"] { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 1px solid currentColor; cursor: pointer; forced-color-adjust: none; }
  [part="suggestion"] svg { width: 16px; height: 16px; visibility: hidden; }
  [part="suggestion"][aria-pressed="true"] svg { visibility: visible; }
  [part="suggestion"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="status"] { flex-basis: 100%; font-size: .875em; }
  [part="status"]:empty { display: none; }
  [part="palette"] { display: flex; align-items: flex-end; gap: 12px; }
  [part="tones"] { display: flex; flex: 1 1 0; min-width: 88px; height: 28px; border: 1px solid currentColor; forced-color-adjust: none; }
  [part="tone"] { flex: 1; }
  [part="reset"] { flex: none; }
  [part="actions"] { margin-top: 12px; }
`;

/**
 * The theme editor in forced colors, the same in every design: the tones and the suggestions keep
 * their colors, as they show them, framed in the color of the text; a focused suggestion ringed in
 * Highlight. Each design puts it after its own focus ring.
 */
export const themeEditorForced = css`
  @media (forced-colors: active) {
    [part="tones"], [part="suggestion"] { border: 1px solid CanvasText; forced-color-adjust: none; }
    [part="suggestion"]:focus-visible { outline-color: Highlight; }
  }
`;
