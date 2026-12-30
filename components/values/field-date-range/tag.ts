/**
 * The date range field as the framework registers it, `h5-field-date-range`. The installed design
 * draws it (ARCH-framework-and-designs §2).
 */
import { FieldDateRangeElement } from './element';

export class H5FieldDateRange extends FieldDateRangeElement {}

customElements.define('h5-field-date-range', H5FieldDateRange);
