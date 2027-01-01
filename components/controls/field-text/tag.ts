/**
 * The text field as the framework registers it, `h5-field-text`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { FieldTextElement } from './element';

export class H5FieldText extends FieldTextElement {}

customElements.define('h5-field-text', H5FieldText);
