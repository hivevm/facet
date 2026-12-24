import { css, unsafeCSS } from 'lit';

/** Color role of Material 3, see theme/material.css. */
export const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
export const px = (n: number) => unsafeCSS(`${n}px`);

/** Places a popover below its field (anchor --field), or where there is room. The height is up to the renderer. */
export const dropdown = css`
  position-anchor: --field; position-area: block-end span-inline-end; justify-self: start;
  position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  box-sizing: border-box; inset: auto; margin: 4px 0; border: 0; max-width: calc(100vw - 16px); overflow-y: auto;`;
