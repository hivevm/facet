/**
 * The badge as the framework registers it, `h5-badge`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { BadgeElement } from './element';

export class H5Badge extends BadgeElement {}

customElements.define('h5-badge', H5Badge);
