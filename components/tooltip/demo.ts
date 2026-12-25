import './renderers/material';
import './renderers/compact';
import '../button/renderers/material';
import '../button/renderers/compact';
import type { TooltipElement } from './element';
import { create, demo } from '../../catalog/demo';

const tooltip = create<TooltipElement>();
const button = tooltip.localName.replace('tooltip', 'button');
tooltip.text = 'Saves a copy in this browser';
tooltip.innerHTML = `<${button} variant="outlined">Save</${button}>`;
demo(tooltip);
