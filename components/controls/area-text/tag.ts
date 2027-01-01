/**
 * The text area as the framework registers it, `h5-area-text`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { AreaTextElement } from './element';

export class H5AreaText extends AreaTextElement {}

customElements.define('h5-area-text', H5AreaText);
