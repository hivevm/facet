/**
 * The number field as the framework registers it, `h5-field-number`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { FieldNumberElement } from './element';

export class H5FieldNumber extends FieldNumberElement {}

customElements.define('h5-field-number', H5FieldNumber);
