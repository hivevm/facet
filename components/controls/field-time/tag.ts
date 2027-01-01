/**
 * The time field as the framework registers it, `h5-field-time`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the buttons of its picker.
 */
import { FieldTimeElement } from './element';
import '../../controls/button/tag';
import '../../controls/icon-button/tag';

export class H5FieldTime extends FieldTimeElement {}

customElements.define('h5-field-time', H5FieldTime);
