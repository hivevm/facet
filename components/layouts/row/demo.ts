import { create, demo } from '../../../catalog/demo';
import type { RowElement } from './element';

/** Three children. The controls set the width of the row, and the attributes. */
const row = create<RowElement>();
row.className = 'rowed';
row.innerHTML = ['First', 'Second,<br>with two lines', 'Third'].map((text) => `<div class="item">${text}</div>`).join('');
const set = (element: Element, attribute: string, control: string) => {
  const { value } = document.querySelector<HTMLInputElement>(`#row-${control}`)!;
  if (value) element.setAttribute(attribute, value); else element.removeAttribute(attribute);
};
demo(row, () => {
  row.style.width = `${document.querySelector<HTMLInputElement>('#row-width')!.value}px`;
  for (const name of ['gap', 'align', 'justify']) set(row, name, name);
  const [first, ...others] = row.children;
  set(first!, 'columns', 'first');
  for (const child of others) set(child, 'columns', 'others');
  set(others.at(-1)!, 'offset', 'offset');
});
