import { unsafeCSS } from 'lit';

/** Color role of Material 3, see theme/material.css. */
export const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
