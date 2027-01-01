/**
 * The menu as the framework registers it, `h5-menu`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { MenuElement } from './element';

// The detail of its event, for the package entry of the menu.
export type { MenuActionDetail } from './element';

export class H5Menu extends MenuElement {}

customElements.define('h5-menu', H5Menu);
