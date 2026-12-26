import type { DateRangeFieldElement } from './element';
import type { SelectElement } from '../../controls/select/element';
import { checked, create, demo } from '../../../catalog/demo';

const field = create<DateRangeFieldElement>();
Object.assign(field, { label: 'Stay', start: '2025-05-14', end: '2025-05-18' });
demo(field, () => {
  field.locale = document.querySelector<SelectElement>('#locale')!.value;
  field.min = checked('limits') ? '2025-05-05' : '';
  field.max = checked('limits') ? '2025-06-20' : '';
  field.supporting = checked('limits') ? 'In May or June 2025' : 'Arrival and departure';
  field.required = checked('required');
  field.error = checked('error') ? 'No rooms in this period' : '';
});
