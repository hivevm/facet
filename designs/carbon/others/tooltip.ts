import { TooltipElement } from '../../../components/others/tooltip/element';
import { tooltipFrame } from '../../../components/others/tooltip/frame';
import { tooltipLook } from '../tooltip';

export class H5Tooltip extends TooltipElement {
  static styles = [tooltipLook, tooltipFrame];
}

customElements.define('h5-tooltip', H5Tooltip);
