/**
 * The checkbox area as the framework registers it, `h5-area-checkbox`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { AreaCheckboxElement } from './element';

export class H5AreaCheckbox extends AreaCheckboxElement {}

customElements.define('h5-area-checkbox', H5AreaCheckbox);
