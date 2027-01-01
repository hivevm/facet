import type { TooltipElement } from './element';
import { create, demo } from '../../../catalog/demo';

const tooltip = create<TooltipElement>();
tooltip.text = 'Saves a copy in this browser';
tooltip.innerHTML = `<h5-button variant="outlined">Save</h5-button>`;
demo(tooltip);
