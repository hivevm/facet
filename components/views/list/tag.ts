/**
 * The list as the framework registers it, `h5-list`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { ListElement } from './element';

export class H5List extends ListElement {}

customElements.define('h5-list', H5List);
