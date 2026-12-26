import type { CalendarElement } from './element';
import type { SelectElement } from '../../controls/select/element';
import { checked, create, demo } from '../../../catalog/demo';

const calendar = create<CalendarElement>();
Object.assign(calendar, { value: '2025-05-14', start: '2025-05-14', end: '2025-05-18', confirm: true });
demo(calendar, () => {
  calendar.locale = document.querySelector<SelectElement>('#locale')!.value;
  calendar.range = checked('range');
  calendar.min = checked('limits') ? '2025-05-05' : '';
  calendar.max = checked('limits') ? '2025-06-20' : '';
});
