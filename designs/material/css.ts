import { unsafeCSS } from 'lit';

/** Color role of Material 3, see designs/material/theme.css. */
export const color = (role: string) => unsafeCSS(`var(--md-sys-color-${role})`);
