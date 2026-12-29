/**
 * The progress indicator as the framework registers it, `h5-progress`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { ProgressElement } from './element';

export class H5Progress extends ProgressElement {}

customElements.define('h5-progress', H5Progress);
