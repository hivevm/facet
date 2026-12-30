/** Common look of the compact design. Colors: designs/compact/theme.css */
import { css, unsafeCSS } from 'lit';

export const color = (role: string) => unsafeCSS(`var(--h5-compact-${role})`);
/** State layer: mixes the text color into the container. */
export const tint = (container: string, percent: number) => unsafeCSS(`color-mix(in srgb, currentColor ${percent}%, ${container})`);
export const font = css`var(--h5-compact-typeface, Inter, Roboto, system-ui, sans-serif)`;
export const focusRing = css`outline: 2px solid ${color('accent')}; outline-offset: 2px;`;
