import type { NumberFieldElement } from './element';
import type { SelectElement } from '../select/element';
import { checked, create, demo } from '../../../catalog/demo';

const field = create<NumberFieldElement>();
const locale = document.querySelector<SelectElement>('#locale')!;
Object.assign(field, { label: 'Price (€)', value: '1249.9', supporting: 'Arrow keys: one step up or down' });
demo(field, () => {
  field.locale = locale.value;
  field.step = checked('cents') ? 0.01 : 1;
  field.min = checked('limits') ? '0' : '';
  field.max = checked('limits') ? '5000' : '';
  field.required = checked('required');
  field.error = checked('error') ? 'More than your budget' : '';
});
