/**
 * The slider as the framework registers it, `h5-slider`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { SliderElement } from './element';

export class H5Slider extends SliderElement {}

customElements.define('h5-slider', H5Slider);
