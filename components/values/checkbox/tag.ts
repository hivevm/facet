/**
 * The checkbox as the framework registers it, `h5-checkbox`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { CheckboxElement } from './element';

export class H5Checkbox extends CheckboxElement {}

customElements.define('h5-checkbox', H5Checkbox);
