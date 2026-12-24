import './renderers/material';
import './renderers/compact';
import type { ColorFieldElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

const field = create<ColorFieldElement>();
Object.assign(field, { label: 'Color', value: '#6750a4', supporting: 'Hex value, or use the color button' });
demo(field, () => { field.error = checked('error') ? 'This color is already in use' : ''; });
