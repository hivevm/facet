import { css } from 'lit';

/**
 * Arrangement of the option list, the same in every design. It is in the light DOM, so every selector begins with its tag.
 * In a field (controlled), the field gives the look of its options; only this frame applies there.
 */
export const optionListFrame = css`
  h5-option-list { display: block; }
  h5-option-list > :is(option, optgroup) { display: none; }
  h5-option-list:not([controlled]) { box-sizing: border-box; overflow-y: auto; overscroll-behavior: contain; outline: none; }
  h5-option-list:not([controlled]) :is([part="option"], [part="group"]) { display: flex; align-items: center; white-space: nowrap; }
  h5-option-list:not([controlled]) [part="option"] { position: relative; cursor: pointer; }
  h5-option-list:not([controlled]) [part="option"][aria-disabled="true"] { cursor: default; }
`;
