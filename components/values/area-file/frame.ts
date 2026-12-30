import { css } from 'lit';
import { labelSupportHeadless } from '../../shared/css';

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
