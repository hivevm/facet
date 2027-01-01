/**
 * The range slider as the framework registers it, `h5-range-slider`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { RangeSliderElement } from './element';

export class H5RangeSlider extends RangeSliderElement {}

customElements.define('h5-range-slider', H5RangeSlider);
