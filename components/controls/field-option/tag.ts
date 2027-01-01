/**
 * The option field as the framework registers it, `h5-field-option`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { FieldOptionElement } from './element';

export class H5FieldOption extends FieldOptionElement {}

customElements.define('h5-field-option', H5FieldOption);
