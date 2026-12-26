import type { FieldColorElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const field = create<FieldColorElement>();
Object.assign(field, { label: 'Color', value: '#6750a4', supporting: 'Hex value, or use the color button' });
demo(field, () => { field.error = checked('error') ? 'This color is already in use' : ''; });
