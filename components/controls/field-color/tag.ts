/**
 * The color field as the framework registers it, `h5-field-color`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the buttons of its picker.
 */
import { FieldColorElement } from './element';
import '../../controls/button/tag';

export class H5FieldColor extends FieldColorElement {}

customElements.define('h5-field-color', H5FieldColor);
