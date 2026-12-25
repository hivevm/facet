import './renderers/material';
import './renderers/compact';
import type { TimeFieldElement } from './element';
import type { SelectElement } from '../select/element';
import { checked, create, demo } from '../../catalog/demo';

const field = create<TimeFieldElement>();
Object.assign(field, { label: 'Start', value: '14:30' });
demo(field, () => {
  field.locale = document.querySelector<SelectElement>('#locale')!.value;
  field.min = checked('limits') ? '08:00' : '';
  field.max = checked('limits') ? '18:00' : '';
  field.supporting = checked('limits') ? 'During opening hours' : 'Every minute can be typed';
  field.error = checked('error') ? 'Already taken' : '';
});
