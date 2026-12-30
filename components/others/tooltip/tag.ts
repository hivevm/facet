/**
 * The tooltip as the framework registers it, `h5-tooltip`. The installed design draws it
 * (ARCH-framework-and-designs §2).
 */
import { TooltipElement } from './element';

export class H5Tooltip extends TooltipElement {}

customElements.define('h5-tooltip', H5Tooltip);
