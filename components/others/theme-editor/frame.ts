import { css } from 'lit';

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
