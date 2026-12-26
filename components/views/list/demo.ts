import type { ListElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const list = create<ListElement>();
Object.assign(list, { label: 'Destination', supporting: 'Prices per person' });
list.innerHTML = `
  <optgroup label="Europe"><option value="lisbon" data-supporting="From €240" selected>Lisbon</option>
    <option value="oslo" data-supporting="From €310">Oslo</option><option value="rome" data-supporting="Fully booked" disabled>Rome</option></optgroup>
  <optgroup label="Asia"><option value="kyoto" data-supporting="From €890">Kyoto</option><option value="seoul" data-supporting="From €840">Seoul</option></optgroup>`;
demo(list, () => {
  list.multiple = checked('multiple');
  list.required = checked('required');
  list.error = checked('error') ? 'No flights on this date' : '';
});
