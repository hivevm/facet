/**
 * The segmented button as the framework registers it, `h5-segmented-button`. The installed design
 * draws it (ARCH-framework-and-designs §2).
 */
import { SegmentedButtonElement } from './element';

export class H5SegmentedButton extends SegmentedButtonElement {}

customElements.define('h5-segmented-button', H5SegmentedButton);
