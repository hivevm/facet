/**
 * The tag as the framework registers it, `h5-tag`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { TagElement } from './element';

export class H5Tag extends TagElement {}

customElements.define('h5-tag', H5Tag);
