import type { OptionListElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

const list = create<OptionListElement>();
list.setAttribute('aria-label', 'Fruit');
list.innerHTML = `<optgroup label="Sweet"><option value="apple">Apple</option><option value="banana">Banana</option><option value="mango" disabled>Mango</option></optgroup>
  <optgroup label="Sour"><option value="lemon">Lemon</option><option value="lime">Lime</option></optgroup>`;
list.value = 'banana';
demo(list, () => {
  list.multiple = checked('multiple');
  list.query = checked('filter') ? 'l' : '';
});
