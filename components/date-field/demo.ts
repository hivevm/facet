import './renderers/material';
import './renderers/compact';
import type { DateFieldElement } from './element';
import type { SelectElement } from '../select/element';
import { checked, create, demo } from '../../catalog/demo';

const field = create<DateFieldElement>();
Object.assign(field, { label: 'Arrival', value: '2025-05-14' });
demo(field, () => {
  field.locale = document.querySelector<SelectElement>('#locale')!.value;
  field.min = checked('limits') ? '2025-05-05' : '';
  field.max = checked('limits') ? '2025-06-20' : '';
  field.supporting = checked('limits') ? 'In May or June 2025' : 'Day you arrive';
  field.error = checked('error') ? 'No rooms on this day' : '';
});
