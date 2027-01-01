/**
 * The chip area as the framework registers it, `h5-area-chip`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the chip, which it shows every chosen value in.
 */
import { AreaChipElement } from './element';
import '../../controls/chip/tag';

export class H5AreaChip extends AreaChipElement {}

customElements.define('h5-area-chip', H5AreaChip);
