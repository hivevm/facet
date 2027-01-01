/**
 * The file area as the framework registers it, `h5-area-file`. The installed design draws it
 * (ARCH-framework-and-designs §2), and the chip, which it shows every chosen file in.
 */
import { AreaFileElement } from './element';
import '../../controls/chip/tag';

export class H5AreaFile extends AreaFileElement {}

customElements.define('h5-area-file', H5AreaFile);
