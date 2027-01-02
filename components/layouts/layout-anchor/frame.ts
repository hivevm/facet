import { css } from 'lit';

/**
 * The area of the anchor layout: as large as the element around it. The same in every design; the
 * layout manager places the items (shared/layouts/anchor.ts).
 */
export const layoutAnchorFrame = css`
  :host { display: block; box-sizing: border-box; width: 100%; height: 100%; }
  :host([hidden]) { display: none; }
  [part="container"] { height: 100%; }
`;

/** Without a design (ARCH-framework-and-designs §5): the frame alone, the layout draws nothing. */
export const layoutAnchorHeadless = [layoutAnchorFrame];
