import './renderers/material';
import './renderers/compact';
import type { RadioGroupElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

const group = create<RadioGroupElement>();
Object.assign(group, { label: 'Delivery', value: 'standard', supporting: 'Free from 50 €' });
group.append(new Option('Standard', 'standard'), new Option('Express', 'express'), new Option('Pick up (closed)', 'pickup'));
group.querySelectorAll('option')[2]!.disabled = true;
demo(group, () => {
  group.required = checked('required');
  group.error = checked('error') ? 'Not available in your area' : '';
});
