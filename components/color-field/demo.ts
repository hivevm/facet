import { H5ColorField } from './renderers/material';
import { checked, demo } from '../../catalog/demo';

const field = new H5ColorField();
Object.assign(field, { label: 'Color', value: '#6750a4', supporting: 'Hex value, or use the color button' });
demo(field, () => { field.error = checked('error') ? 'This color is already in use' : ''; });
