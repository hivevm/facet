/**
 * The icon button as the framework registers it, `h5-icon-button`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { IconButtonElement } from './element';

export class H5IconButton extends IconButtonElement {}

customElements.define('h5-icon-button', H5IconButton);
