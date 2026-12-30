/**
 * The select as the framework registers it, `h5-select`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { SelectElement } from './element';

export class H5Select extends SelectElement {}

customElements.define('h5-select', H5Select);
