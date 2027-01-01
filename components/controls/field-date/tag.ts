/**
 * The date field as the framework registers it, `h5-field-date`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the buttons of its picker.
 */
import { FieldDateElement } from './element';
import '../../controls/button/tag';

export class H5FieldDate extends FieldDateElement {}

customElements.define('h5-field-date', H5FieldDate);
