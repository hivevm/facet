/**
 * The chip as the framework registers it, `h5-chip`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { ChipElement } from './element';

export class H5Chip extends ChipElement {}

customElements.define('h5-chip', H5Chip);
