import type { CheckboxGroupElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const group = create<CheckboxGroupElement>();
Object.assign(group, { label: 'Toppings', supporting: 'Up to three are included' });
group.innerHTML = `<option value="cheese" selected>Cheese</option><option value="olives">Olives</option><option value="basil" selected>Basil</option>
  <option value="truffle" disabled>Truffle (sold out)</option>`;
demo(group, () => {
  group.required = checked('required');
  group.error = checked('error') ? 'Not available today' : '';
});
