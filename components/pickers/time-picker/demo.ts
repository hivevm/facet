import type { TimePickerElement } from './element';
import type { SelectElement } from '../../controls/select/element';
import { checked, create, demo } from '../../../catalog/demo';

const picker = create<TimePickerElement>();
Object.assign(picker, { value: '14:30' });
demo(picker, () => {
  picker.locale = document.querySelector<SelectElement>('#locale')!.value;
  picker.mode = checked('typed') ? 'input' : 'dial';
  picker.min = checked('limits') ? '08:00' : '';
  picker.max = checked('limits') ? '18:00' : '';
});
