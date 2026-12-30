/**
 * The entry list as the framework registers it, `h5-entry-list`, with its entries and groups,
 * `h5-entry` and `h5-entry-group`. The installed design draws them (ARCH-framework-and-designs §2).
 */
import { EntryElement, EntryGroupElement, EntryListElement } from './element';

export class H5EntryList extends EntryListElement {}
export class H5Entry extends EntryElement {}
export class H5EntryGroup extends EntryGroupElement {}

customElements.define('h5-entry-list', H5EntryList);
customElements.define('h5-entry', H5Entry);
customElements.define('h5-entry-group', H5EntryGroup);
