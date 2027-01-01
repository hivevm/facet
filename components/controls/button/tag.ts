/**
 * The button as the framework registers it, `h5-button`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { ButtonElement } from './element';

export class H5Button extends ButtonElement {}

customElements.define('h5-button', H5Button);
