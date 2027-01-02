import { css } from 'lit';

/**
 * The general field is a block that its component fills, the same in every design
 * (CMP-field-by-type §11). It draws nothing. flow-root keeps the margins of
 * the component inside it, as its own inline-block does. The CSS of the page wins over ::slotted().
 */
export const fieldHeadless = css`
  :host { display: block; }
  :host([hidden]) { display: none; }
  ::slotted(*) { display: flow-root; box-sizing: border-box; width: 100%; }
`;
