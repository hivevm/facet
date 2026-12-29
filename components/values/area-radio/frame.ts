import { css } from 'lit';
import { labelSupportHeadless } from '../../shared/css';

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
