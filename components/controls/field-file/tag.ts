/**
 * The file field as the framework registers it, `h5-field-file`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { FieldFileElement } from './element';

export class H5FieldFile extends FieldFileElement {}

customElements.define('h5-field-file', H5FieldFile);
