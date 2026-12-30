/**
 * The tree as the framework registers it, `h5-tree`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { TreeElement } from './element';

export class H5Tree extends TreeElement {}

customElements.define('h5-tree', H5Tree);
