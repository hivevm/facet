/**
 * The tabs as the framework registers them, `h5-tabs`. The installed design draws them
 * (ARCH-framework-and-designs §2).
 */
import { TabsElement } from './element';

export class H5Tabs extends TabsElement {}

customElements.define('h5-tabs', H5Tabs);
