/**
 * The dialog as the framework registers it, `h5-dialog`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { DialogElement } from './element';

export class H5Dialog extends DialogElement {}

customElements.define('h5-dialog', H5Dialog);
