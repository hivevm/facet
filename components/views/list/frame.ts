import { css } from 'lit';
import { labelSupportHeadless, markHeadless } from '../../shared/css';

/**
 * The list without a design (ARCH-framework-and-designs §5): its options framed in the color of the
 * text, 24 px high at least; the focus rings the list outside and the active option inside, a
 * selected option is checked by a drawn mark, in a box with multiple; an error doubles the frame.
 */
export const listHeadless = [labelSupportHeadless, markHeadless('[aria-selected="true"]', ':host([multiple])'), css`
  :host { display: inline-flex; flex-direction: column; vertical-align: top; }
  [part="list"] { overflow-y: auto; padding: 2px 0; border: 1px solid currentColor; outline: none; }
  [part="list"]:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
  [part="list"].error { border-style: double; border-width: 3px; }
  [part="group"] { padding: 4px 8px 0; font-weight: bold; }
  [part="option"] { display: flex; align-items: center; gap: 8px; box-sizing: border-box; min-height: 24px; padding: 2px 8px; cursor: pointer; }
  [part="list"]:focus-visible [part="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
  [part="option"][aria-disabled="true"] { color: GrayText; cursor: default; }
  [part="text"] { display: flex; flex-direction: column; flex: 1; min-width: 0; }
  [part="supporting"] { font-size: .875em; }
  :host([disabled]) { color: GrayText; }
  :host([disabled]) [part="option"] { pointer-events: none; }
`];
