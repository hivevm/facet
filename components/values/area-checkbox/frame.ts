import { css } from 'lit';
import { labelSupportHeadless } from '../../shared/css';
import { boxHeadless } from '../checkbox/frame';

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
