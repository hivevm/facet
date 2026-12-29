/**
 * The switch as the framework registers it, `h5-switch`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { SwitchElement } from './element';

export class H5Switch extends SwitchElement {}

customElements.define('h5-switch', H5Switch);
