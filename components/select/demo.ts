import './renderers/material';
import './renderers/compact';
import type { SelectElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

const field = create<SelectElement>();
Object.assign(field, { label: 'Fruit', value: 'apple', supporting: 'Type a letter to jump to an option' });
field.innerHTML = `
  <optgroup label="Berries"><option value="blueberry">Blueberry</option><option value="raspberry">Raspberry</option>
    <option value="strawberry" disabled>Strawberry (sold out)</option></optgroup>
  <optgroup label="Other"><option value="apple">Apple</option><option value="apricot">Apricot</option>
    <option value="banana">Banana</option><option value="cherry">Cherry</option><option value="mango">Mango</option>
    <option value="pear">Pear</option></optgroup>`;
demo(field, () => {
  field.required = checked('required');
  field.error = checked('error') ? 'This fruit is not in season' : '';
});
