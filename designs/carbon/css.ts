/** Common look of the Carbon design. Colors: designs/carbon/theme.css */
import { css, unsafeCSS } from 'lit';

export const color = (role: string) => unsafeCSS(`var(--h5-carbon-${role})`);
/** State layer: mixes the text color into the container. */
export const tint = (container: string, percent: number) => unsafeCSS(`color-mix(in srgb, currentColor ${percent}%, ${container})`);
/** Hover and pressed of the colored buttons: Carbon makes them darker, in light and dark mode. */
export const shade = (container: string, percent: number) => unsafeCSS(`color-mix(in srgb, #000 ${percent}%, ${container})`);
export const font = css`var(--h5-carbon-typeface, 'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif)`;
/** Carbon draws the focus inside the element: 2 px in the focus color. */
export const focusRing = css`outline: 2px solid ${color('focus')}; outline-offset: -2px;`;
