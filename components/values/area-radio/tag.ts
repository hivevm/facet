/**
 * The radio area as the framework registers it, `h5-area-radio`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { AreaRadioElement } from './element';

export class H5AreaRadio extends AreaRadioElement {}

customElements.define('h5-area-radio', H5AreaRadio);
