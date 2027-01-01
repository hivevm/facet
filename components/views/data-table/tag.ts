/**
 * The data table as the framework registers it, `h5-data-table`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the icon buttons of its pages.
 */
import { DataTableElement } from './element';
import '../../controls/icon-button/tag';

export class H5DataTable extends DataTableElement {}

customElements.define('h5-data-table', H5DataTable);
