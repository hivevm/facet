/**
 * The icon of a design for a button without text of its own, such as the arrows of a calendar or
 * the pages of a data table: without a design, a glyph in its place
 * (ARCH-framework-and-designs §5).
 */
import { nothing, svg } from 'lit';

/**
 * The icon of a design, or without one a glyph in its place, in a box of 24 × 24. The svg around it
 * is hidden from screen readers; the button has its name.
 */
export const iconOr = (icon: unknown, glyph: string) => (icon === nothing || icon === undefined
  ? svg`<text x="12" y="17" text-anchor="middle" font-size="16" fill="currentColor">${glyph}</text>` : icon);
