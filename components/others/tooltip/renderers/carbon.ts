import { TooltipElement } from '../element';
import { tooltipFrame } from '../frame';
import { tooltipLook } from '../../../shared/carbon/tooltip';

export class H5Tooltip extends TooltipElement {
  static styles = [tooltipLook, tooltipFrame];
}

customElements.define('h5-tooltip', H5Tooltip);
