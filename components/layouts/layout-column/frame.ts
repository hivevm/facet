import { css } from 'lit';

/**
 * The area of the column layout: as wide as the element around it, and no higher than the page lets
 * the element be. The same in every design; the layout manager places the items
 * (shared/layouts/column.ts).
 */
export const layoutColumnFrame = css`
  :host { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; }
  :host([hidden]) { display: none; }
  [part="container"] { flex: 1 1 auto; min-height: 0; }
  /* Inside, in the room beside the items, so that nothing around the element cuts it off. */
  [part="container"]:focus-visible { outline: 2px solid Highlight; outline-offset: -2px; }
`;

/** Without a design (ARCH-framework-and-designs §5): the frame alone, the layout draws nothing. */
export const layoutColumnHeadless = [layoutColumnFrame];
