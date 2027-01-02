import type { LayoutColumnElement } from './element';
import { checked, create, demo } from '../../../catalog/demo';

/** Four items, the second one and the column follow the controls. */
const layout = create<LayoutColumnElement>();
layout.className = 'stacked';
layout.innerHTML = ['First', 'Second', 'Third', 'Fourth'].map((name) => `<div class="item">${name}</div>`).join('');
const second = layout.querySelectorAll<HTMLElement>('.item')[1]!;
demo(layout, () => {
  for (const [name, element, attribute] of [['gap', layout, 'gap'], ['height', layout, 'height'], ['item', second, 'height']] as const) {
    const { value } = document.querySelector<HTMLInputElement>(`#column-${name}`)!;
    if (value) element.setAttribute(attribute, value); else element.removeAttribute(attribute);
  }
  second.hidden = checked('column-hidden');
});
